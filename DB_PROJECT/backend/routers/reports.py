import csv
import io
from fastapi import APIRouter, HTTPException, Response
from fastapi.responses import StreamingResponse
from database.oracle import get_connection, release_connection

router = APIRouter(prefix="/api/reports", tags=["reports"])

@router.get("/sales")
def get_sales_report():
    conn = get_connection()
    try:
        cursor = conn.cursor()
        # 1. We use very wide column headers to force Excel to widen the column by default
        # 2. We use a short DD-Mon format (e.g. 17-May) which is compact
        # 3. We add extra spaces around the date to act as a 'buffer'
        cursor.execute("""
            SELECT o.order_id, '   ' || TO_CHAR(o.order_date, 'DD-Mon-YYYY') || '   ', s.name, o.status, p.amount
            FROM stu_order o
            JOIN student s ON o.student_id = s.student_id
            JOIN payment p ON o.order_id = p.order_id
            WHERE o.status != 'Top-up'
            ORDER BY o.order_date DESC
        """)
        rows = cursor.fetchall()

        output = io.StringIO()
        # Ultra-wide headers to force auto-fit behavior in most spreadsheet apps
        output.write("ORDER_ID_NUMBER, TRANSACTION_RECORD_DATE_FULL, STUDENT_CUSTOMER_NAME, ORDER_FULFILLMENT_STATUS, TOTAL_TRANSACTION_AMOUNT_PKR\n")
        
        for row in rows:
            oid = str(row[0])
            date = str(row[1])
            student = str(row[2]).strip().replace(',', '')
            status = str(row[3]).strip()
            amount = str(row[4])
            
            line = f"{oid},{date},{student},{status},{amount}\n"
            output.write(line)

        content = output.getvalue().encode('utf-8')
        
        return Response(
            content=content,
            media_type="text/csv",
            headers={
                "Content-Disposition": "attachment; filename=sales_report.csv"
            }
        )
    except Exception as e:
        return Response(content=f"Error: {str(e)}", media_type="text/plain")
    finally:
        release_connection(conn)

@router.get("/inventory")
def get_inventory_report():
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT m.name, c.category_name, m.price, m.is_available, m.is_popular, NVL(i.stock_quantity, 0)
            FROM menu_item m
            JOIN category c ON m.category_id = c.category_id
            LEFT JOIN inventory i ON m.item_id = i.item_id
            ORDER BY c.category_name, m.name
        """)
        rows = cursor.fetchall()

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Item Name", "Category", "Price (PKR)", "Status", "Is Popular", "Stock Quantity"])
        for row in rows:
            status = "Available" if row[3] == 1 else "Hidden/Inactive"
            popular = "Yes" if row[4] == 1 else "No"
            writer.writerow([row[0], row[1], row[2], status, popular, row[5]])

        output.seek(0)
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode('utf-8')),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=inventory_report.csv"}
        )
    finally:
        release_connection(conn)
