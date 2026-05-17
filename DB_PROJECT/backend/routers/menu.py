from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from database.oracle import get_connection, release_connection
import oracledb

router = APIRouter(prefix="/api/menu", tags=["menu"])

class MenuItemData(BaseModel):
    name: str
    price: float
    category: str
    description: Optional[str] = ""
    available: Optional[bool] = True
    popular: Optional[bool] = False
    image_url: Optional[str] = ""

@router.get("")
def get_menu():
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT m.item_id, m.name, c.category_name, m.price, m.description, m.is_popular, m.is_available, m.image_url,
            (SELECT AVG(rating) FROM feedback WHERE item_id = m.item_id) as avg_rating,
            (SELECT COUNT(*) FROM feedback WHERE item_id = m.item_id) as rating_count,
            NVL(i.stock_quantity, 0) as stock
            FROM menu_item m 
            JOIN category c ON m.category_id = c.category_id
            LEFT JOIN inventory i ON m.item_id = i.item_id
        """)
        return [{
            "id": row[0], 
            "name": row[1], 
            "category": row[2], 
            "price": float(row[3]), 
            "description": row[4], 
            "popular": bool(row[5]), 
            "available": bool(row[6]), 
            "image_url": row[7],
            "rating": float(row[8]) if row[8] else 0,
            "ratingCount": row[9],
            "stock": row[10]
        } for row in cursor.fetchall()]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.post("/{item_id}/feedback")
def submit_feedback(item_id: int, data: dict):
    student_id = data.get("studentId")
    rating = data.get("rating")
    comments = data.get("comments", "")
    
    conn = get_connection()
    try:
        cursor = conn.cursor()
        # Check if student already rated this item
        cursor.execute("SELECT feedback_id FROM feedback WHERE item_id = :1 AND student_id = :2", [item_id, student_id])
        existing = cursor.fetchone()
        
        if existing:
            cursor.execute("UPDATE feedback SET rating = :1, comments = :2 WHERE feedback_id = :3", [rating, comments, existing[0]])
        else:
            cursor.execute("INSERT INTO feedback (item_id, student_id, rating, comments) VALUES (:1, :2, :3, :4)", [item_id, student_id, rating, comments])
        
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.post("")
def add_menu_item(data: MenuItemData):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT category_id FROM category WHERE category_name = :1", [data.category])
        cat = cursor.fetchone()
        if not cat:
            var = cursor.var(int)
            cursor.execute("INSERT INTO category (category_name) VALUES (:1) RETURNING category_id INTO :2", [data.category, var])
            category_id = var.getvalue()[0]
        else:
            category_id = cat[0]
        item_id_var = cursor.var(int)
        cursor.execute("INSERT INTO menu_item (name, price, description, category_id, is_popular, is_available, image_url) VALUES (:1, :2, :3, :4, :5, :6, :7) RETURNING item_id INTO :8", [data.name, data.price, data.description, category_id, 1 if data.popular else 0, 1 if data.available else 0, data.image_url, item_id_var])
        item_id = item_id_var.getvalue()[0]
        
        # Initialize inventory with 0 stock
        cursor.execute("INSERT INTO inventory (item_id, stock_quantity) VALUES (:1, 0)", [item_id])
        
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.put("/{item_id}")
def update_menu_item(item_id: int, data: MenuItemData):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT category_id FROM category WHERE category_name = :1", [data.category])
        cat = cursor.fetchone()
        if not cat:
            var = cursor.var(int)
            cursor.execute("INSERT INTO category (category_name) VALUES (:1) RETURNING category_id INTO :2", [data.category, var])
            category_id = var.getvalue()[0]
        else:
            category_id = cat[0]
        cursor.execute("UPDATE menu_item SET name = :1, price = :2, description = :3, category_id = :4, is_popular = :5, is_available = :6, image_url = :7 WHERE item_id = :8", [data.name, data.price, data.description, category_id, 1 if data.popular else 0, 1 if data.available else 0, data.image_url, item_id])
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.delete("/{item_id}")
def delete_menu_item(item_id: int):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM menu_item WHERE item_id = :1", [item_id])
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        # If order details exist, we just deactivate
        cursor.execute("UPDATE menu_item SET is_available = 0 WHERE item_id = :1", [item_id])
        conn.commit()
        return {"success": True}
    finally:
        release_connection(conn)
