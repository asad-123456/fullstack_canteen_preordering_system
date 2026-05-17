from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from database.oracle import get_connection, release_connection
import oracledb
import re

router = APIRouter(prefix="/api", tags=["auth"])

class LoginData(BaseModel):
    username: str
    password: str
    required_role: Optional[str] = None

@router.post("/login")
def login(data: LoginData):
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT user_id, role, username FROM app_user WHERE UPPER(username) = UPPER(:1) AND password = :2", [data.username, data.password])
        user_base = cursor.fetchone()
        if not user_base:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        user_id, role, actual_username = user_base
        
        # Enforce required role if provided
        if data.required_role and role != data.required_role:
             raise HTTPException(status_code=401, detail=f"Unauthorized. This account does not have {data.required_role} access.")

        if role == 'student':
            cursor.execute("SELECT name, student_id, balance FROM student WHERE user_id = :1", [user_id])
            details = cursor.fetchone()
            if details:
                return {"success": True, "user": {"name": details[0], "id": details[1], "username": actual_username, "role": "student", "balance": float(details[2])}}
        elif role == 'admin':
            cursor.execute("SELECT name, admin_id FROM admin WHERE user_id = :1", [user_id])
            details = cursor.fetchone()
            if details:
                return {"success": True, "user": {"name": details[0], "id": f"ADM-{details[1]}", "username": actual_username, "role": "admin", "balance": 0.0}}
        raise HTTPException(status_code=401, detail="User details not found")
    finally:
        release_connection(conn)

@router.post("/register")
def register(data: dict):
    # Constraint: Seat Number must be AAXXXXX (e.g. CS24082, EL24078)
    username = data.get('username', '')
    if not re.match(r"^[A-Z]{2}\d{5}$", username, re.IGNORECASE):
        raise HTTPException(status_code=400, detail="Seat Number must follow the pattern AAXXXXX (e.g. CS24082, EL24078)")

    conn = get_connection()
    try:
        cursor = conn.cursor()
        
        # Check if username already exists
        cursor.execute("SELECT 1 FROM app_user WHERE UPPER(username) = UPPER(:1)", [username])
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Username already exists")

        user_id_var = cursor.var(int)
        cursor.execute("INSERT INTO app_user (username, password, role) VALUES (:1, :2, 'student') RETURNING user_id INTO :3", [username, data['password'], user_id_var])
        user_id = user_id_var.getvalue()[0]
        
        cursor.execute("INSERT INTO student (student_id, name, balance, user_id) VALUES (:1, :2, 0.0, :3)", [username.upper(), data['name'], user_id])
        
        conn.commit()
        return {"success": True}
    except HTTPException as e:
        conn.rollback()
        raise e
    except oracledb.Error as e:
        conn.rollback()
        error_obj, = e.args
        if error_obj.code == 1:  # ORA-00001: unique constraint violated
            raise HTTPException(status_code=400, detail="Username or Student ID already exists")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        release_connection(conn)

@router.post("/user/update-password")
def update_password(data: dict):
    username = data.get("username")
    old_password = data.get("oldPassword")
    new_password = data.get("newPassword")
    
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT user_id FROM app_user WHERE UPPER(username) = UPPER(:1) AND password = :2", [username, old_password])
        user = cursor.fetchone()
        if not user:
            raise HTTPException(status_code=401, detail="Incorrect current password")
        
        cursor.execute("UPDATE app_user SET password = :1 WHERE UPPER(username) = UPPER(:2)", [new_password, username])
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)

@router.post("/admin/reset-password")
def reset_password(data: dict):
    student_id = data.get("studentId")
    new_password = data.get("newPassword")
    
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT user_id FROM student WHERE student_id = :1", [student_id])
        res = cursor.fetchone()
        if not res:
            raise HTTPException(status_code=404, detail="Student not found")
        
        user_id = res[0]
        cursor.execute("UPDATE app_user SET password = :1 WHERE user_id = :2", [new_password, user_id])
        conn.commit()
        return {"success": True}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        release_connection(conn)
