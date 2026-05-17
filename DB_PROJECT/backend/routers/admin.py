from fastapi import APIRouter, HTTPException
from database.oracle import get_connection, release_connection

router = APIRouter(prefix="/api/admin", tags=["admin"])

@router.get("/dashboard")
def get_admin_dashboard():
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT SUM(amount) FROM payment p JOIN stu_order o ON p.order_id = o.order_id WHERE o.status != 'Top-up'")
        total_revenue = cursor.fetchone()[0] or 0
        cursor.execute("SELECT COUNT(*) FROM stu_order WHERE status != 'Top-up'")
        total_orders = cursor.fetchone()[0] or 0
        cursor.execute("SELECT COUNT(*) FROM student")
        total_students = cursor.fetchone()[0] or 0
        
        cursor.execute("""
            SELECT o.order_id, s.name, o.status, TO_CHAR(o.order_date, 'YYYY-MM-DD HH:MI AM')
            FROM stu_order o JOIN student s ON o.student_id = s.student_id WHERE o.status != 'Top-up' ORDER BY o.order_date DESC FETCH FIRST 5 ROWS ONLY
        """)
        recent_orders = []
        for row in cursor.fetchall():
            cursor.execute("SELECT m.name, od.quantity FROM order_details od JOIN menu_item m ON od.item_id = m.item_id WHERE od.order_id = :1", [row[0]])
            items_str = ", ".join([f"{r[0]} x{r[1]}" for r in cursor.fetchall()])
            cursor.execute("SELECT SUM(amount) FROM payment WHERE order_id = :1", [row[0]])
            total = cursor.fetchone()[0] or 0
            recent_orders.append({
                "id": f"ORD-{row[0]}", 
                "student": row[1], 
                "item": items_str, 
                "status": row[2],
                "total": float(total)
            })
        
        # Analytics: Revenue over last 7 days
        cursor.execute("""
            SELECT TO_CHAR(TRUNC(o.order_date), 'MM/DD') as order_day, SUM(p.amount)
            FROM stu_order o JOIN payment p ON o.order_id = p.order_id
            WHERE o.status != 'Top-up' AND o.order_date >= TRUNC(SYSDATE) - 7
            GROUP BY TRUNC(o.order_date) ORDER BY TRUNC(o.order_date)
        """)
        revenue_data = [{"name": str(row[0]), "value": float(row[1])} for row in cursor.fetchall()]

        # Analytics: Orders by Category
        cursor.execute("""
            SELECT c.category_name, COUNT(od.detail_id)
            FROM order_details od 
            JOIN menu_item m ON od.item_id = m.item_id 
            JOIN category c ON m.category_id = c.category_id
            GROUP BY c.category_name
        """)
        category_data = [{"name": str(row[0]), "value": int(row[1])} for row in cursor.fetchall()]
            
        return {
            "stats": [
                {"name": "Total Revenue", "value": f"Rs. {float(total_revenue)}", "change": "All time", "icon": "TrendingUp"},
                {"name": "Total Orders", "value": str(total_orders), "change": "All time", "icon": "Clock"},
                {"name": "Total Students", "value": str(total_students), "change": "Registered", "icon": "Users"},
            ],
            "recentOrders": recent_orders,
            "revenueData": revenue_data if revenue_data else [{"name": "Today", "value": 0.0}],
            "categoryData": category_data if category_data else [{"name": "No Orders", "value": 1}]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.get("/students")
def get_admin_students():
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT s.student_id, s.name, s.balance,
            (SELECT COUNT(*) FROM stu_order WHERE student_id = s.student_id AND status != 'Top-up') as order_count
            FROM student s
        """)
        students = []
        for row in cursor.fetchall():
            students.append({
                "id": row[0],
                "name": row[1],
                "balance": float(row[2]),
                "orders": row[3],
                "department": "NED University",
                "status": "Active"
            })
        return students
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.post("/menu/stock")
def update_stock(data: dict):
    item_id = data.get("itemId")
    try:
        quantity = int(data.get("quantity"))
    except (ValueError, TypeError):
        raise HTTPException(status_code=400, detail="Invalid quantity")
    
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("UPDATE inventory SET stock_quantity = :1 WHERE item_id = :2", [quantity, item_id])
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)
