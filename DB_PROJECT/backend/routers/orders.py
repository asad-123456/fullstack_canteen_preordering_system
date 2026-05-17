from fastapi import APIRouter, HTTPException
from database.oracle import get_connection, release_connection
import oracledb

router = APIRouter(prefix="/api/orders", tags=["orders"])

@router.post("")
def place_order(data: dict):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        # 1. Check student balance
        cursor.execute("SELECT balance FROM student WHERE student_id = :1", [data['studentId']])
        balance_row = cursor.fetchone()
        if not balance_row or balance_row[0] < data['total']:
            raise HTTPException(status_code=400, detail="Insufficient balance")
        
        # 2. Check and decrease stock, and calculate real total
        calculated_total = 20.0 # Platform fee
        for item in data['items']:
            cursor.execute("SELECT stock_quantity, price FROM inventory i JOIN menu_item m ON i.item_id = m.item_id WHERE i.item_id = :1 FOR UPDATE", [item['id']])
            row = cursor.fetchone()
            if not row or row[0] < item['quantity']:
                cursor.execute("SELECT name FROM menu_item WHERE item_id = :1", [item['id']])
                item_name = cursor.fetchone()[0]
                raise HTTPException(status_code=400, detail=f"Insufficient stock for {item_name}")
            
            calculated_total += float(row[1]) * item['quantity']
            cursor.execute("UPDATE inventory SET stock_quantity = stock_quantity - :1 WHERE item_id = :2", [item['quantity'], item['id']])
        
        # Enforce price integrity
        if abs(calculated_total - data['total']) > 0.01:
             raise HTTPException(status_code=400, detail="Order total mismatch. Please refresh menu prices.")

        # 3. Update student balance
        cursor.execute("UPDATE student SET balance = balance - :1 WHERE student_id = :2", [calculated_total, data['studentId']])
        
        # 4. Create order
        order_id_var = cursor.var(int)
        cursor.execute("INSERT INTO stu_order (student_id, status) VALUES (:1, 'Preparing') RETURNING order_id INTO :2", [data['studentId'], order_id_var])
        order_id = order_id_var.getvalue()[0]
        
        for item in data['items']:
            cursor.execute("INSERT INTO order_details (order_id, item_id, quantity, unit_price) VALUES (:1, :2, :3, :4)", [order_id, item['id'], item['quantity'], item['price']])
        cursor.execute("INSERT INTO payment (order_id, amount) VALUES (:1, :2)", [order_id, data['total']])
        
        conn.commit()
        return {"success": True, "orderId": f"ORD-{order_id}"}
    except HTTPException as e:
        conn.rollback()
        raise e
    except oracledb.Error as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.get("/{student_id}")
def get_student_orders(student_id: str):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT order_id, status, TO_CHAR(order_date, 'YYYY-MM-DD HH12:MI AM') FROM stu_order WHERE student_id = :1 AND status != 'Top-up' ORDER BY order_date DESC", [student_id])
        orders = []
        for row in cursor.fetchall():
            cursor.execute("SELECT SUM(quantity * unit_price) FROM order_details WHERE order_id = :1", [row[0]])
            total = cursor.fetchone()[0] or 0
            orders.append({"id": f"ORD-{row[0]}", "total": float(total), "status": row[1], "date": row[2]})
        return orders
    finally:
        release_connection(conn)

@router.patch("/{order_id}")
def update_order_status(order_id: str, data: dict):
    numeric_id = order_id.split("-")[-1]
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("UPDATE stu_order SET status = :1 WHERE order_id = :2", [data.get("status"), numeric_id])
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.get("/admin/all")
def get_admin_orders():
    conn = get_connection()
    try:
        cursor = conn.cursor()
        # Include Date and Time
        cursor.execute("""
            SELECT o.order_id, s.name, s.student_id, o.status, 
            TO_CHAR(o.order_date, 'DD-Mon HH12:MI AM') 
            FROM stu_order o 
            JOIN student s ON o.student_id = s.student_id 
            WHERE o.status != 'Top-up' 
            ORDER BY o.order_date DESC
        """)
        orders = []
        for row in cursor.fetchall():
            cursor.execute("SELECT SUM(quantity * unit_price) FROM order_details WHERE order_id = :1", [row[0]])
            total = cursor.fetchone()[0] or 0
            cursor.execute("SELECT m.name, od.quantity FROM order_details od JOIN menu_item m ON od.item_id = m.item_id WHERE od.order_id = :1", [row[0]])
            items_str = ", ".join([f"{r[0]} x{r[1]}" for r in cursor.fetchall()])
            orders.append({"id": f"ORD-{row[0]}", "student": row[1], "studentId": row[2], "items": items_str, "total": float(total), "status": row[3], "time": row[4]})
        return orders
    finally:
        release_connection(conn)
