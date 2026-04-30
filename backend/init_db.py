from app.database import engine, Base
from app.models import HCP, Interaction

print("Initializing Database...")
Base.metadata.create_all(bind=engine)
print("Database Tables Created Successfully! ✅")