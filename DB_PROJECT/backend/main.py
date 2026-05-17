from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.oracle import init_db
from routers import auth, menu, orders, student, admin, reports

app = FastAPI(title="NED Canteen API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_db()

@app.get("/")
def root():
    return {"message": "FastAPI Oracle Backend is running!"}


app.include_router(auth.router)
app.include_router(menu.router)
app.include_router(orders.router)
app.include_router(student.router)
app.include_router(admin.router)
app.include_router(reports.router)
