from fastapi import APIRouter, HTTPException
from database.oracle import get_connection, release_connection
import oracledb

router = APIRouter(prefix="/api/student", tags=["student"])

@router.post("/topup")
def topup_wallet(data: dict):
    student_id = data.get("studentId")
    amount_raw = data.get("amount")
    if amount_raw is None:
        raise HTTPException(status_code=400, detail="Amount is required")
    try:
        amount = float(amount_raw)
        if amount <= 0:
            raise HTTPException(status_code=400, detail="Top-up amount must be greater than zero")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid amount format")

    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT balance FROM student WHERE student_id = :1", [student_id])
        result = cursor.fetchone()
        if not result:
            raise HTTPException(status_code=404, detail="Student not found")
        
        current_balance = float(result[0])
        if current_balance + amount > 10000:
            raise HTTPException(status_code=400, detail="Wallet balance cannot exceed 10,000 PKR")
        
        cursor.execute("UPDATE student SET balance = balance + :1 WHERE student_id = :2", [amount, student_id])

        order_id_var = cursor.var(int)
        cursor.execute("INSERT INTO stu_order (student_id, status) VALUES (:1, 'Top-up') RETURNING order_id INTO :2", [student_id, order_id_var])
        order_id = order_id_var.getvalue()[0]
        cursor.execute("INSERT INTO payment (order_id, amount) VALUES (:1, :2)", [order_id, amount])
        
        conn.commit()
        cursor.execute("SELECT balance FROM student WHERE student_id = :1", [student_id])
        return {"success": True, "newBalance": float(cursor.fetchone()[0])}
    except HTTPException as e:
        conn.rollback()
        raise e
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.get("/transactions/{student_id}")
def get_transactions(student_id: str):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT o.order_id, o.status, p.amount, TO_CHAR(o.order_date, 'YYYY-MM-DD HH:MI AM')
            FROM stu_order o
            JOIN payment p ON o.order_id = p.order_id
            WHERE o.student_id = :1
            ORDER BY o.order_date DESC
        """, [student_id])
        transactions = []
        for row in cursor.fetchall():
            order_id, status, amount, date = row
            description = ""
            if status == 'Top-up':
                description = "Wallet Recharge"
                type_str = "Top-up"
                amount_str = f"+{amount}"
            else:
                cursor.execute("""
                    SELECT m.name, od.quantity 
                    FROM order_details od 
                    JOIN menu_item m ON od.item_id = m.item_id 
                    WHERE od.order_id = :1
                """, [order_id])
                items = cursor.fetchall()
                if items:
                    description = ", ".join([f"{item[0]} x{item[1]}" for item in items])
                else:
                    description = "Canteen Order"
                type_str = "Order"
                amount_str = f"-{amount}"
            
            transactions.append({
                "id": f"TXN-{order_id}",
                "type": type_str,
                "amount": amount_str,
                "date": date,
                "description": description,
                "status": status
            })
        return transactions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.get("/stats/{student_id}")
def get_student_stats(student_id: str):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        # Auto-fulfill old orders (10 min)
        cursor.execute("UPDATE stu_order SET status = 'Completed' WHERE student_id = :1 AND status = 'Preparing' AND order_date < (CURRENT_TIMESTAMP - INTERVAL '10' MINUTE)", [student_id])
        conn.commit()
        
        cursor.execute("SELECT balance FROM student WHERE student_id = :1", [student_id])
        res = cursor.fetchone()
        if not res:
             return {"balance": 0.0, "activeOrders": 0, "monthlySpend": 0.0, "recentActivity": []}
        
        balance = res[0] or 0
        cursor.execute("SELECT COUNT(*) FROM stu_order WHERE student_id = :1 AND status = 'Preparing'", [student_id])
        active_orders = cursor.fetchone()[0] or 0
        cursor.execute("SELECT SUM(p.amount) FROM payment p JOIN stu_order o ON p.order_id = o.order_id WHERE o.student_id = :1 AND o.status != 'Top-up' AND o.order_date >= TRUNC(SYSDATE, 'MM')", [student_id])
        monthly_spend = cursor.fetchone()[0] or 0
        
        cursor.execute("""
            SELECT m.name, od.quantity, p.amount, TO_CHAR(o.order_date, 'HH12:MI AM')
            FROM stu_order o JOIN order_details od ON o.order_id = od.order_id JOIN menu_item m ON od.item_id = m.item_id JOIN payment p ON o.order_id = p.order_id
            WHERE o.student_id = :1 AND o.status != 'Top-up' ORDER BY o.order_date DESC FETCH FIRST 3 ROWS ONLY
        """, [student_id])
        recent_activity = [{"item": f"{r[0]} x{r[1]}", "amount": float(r[2]), "time": r[3]} for r in cursor.fetchall()]
        
        return {"balance": float(balance), "activeOrders": active_orders, "monthlySpend": float(monthly_spend), "recentActivity": recent_activity}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)
