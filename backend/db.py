import os
from sqlalchemy import create_engine, Column, Integer, String, Float, Date
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./sowwise.db')
engine = create_engine(
    DATABASE_URL,
    connect_args={'check_same_thread': False} if DATABASE_URL.startswith('sqlite') else {},
)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


class Price(Base):
    __tablename__ = 'prices'
    id = Column(Integer, primary_key=True)
    date = Column(Date, index=True)
    district = Column(String(50), index=True)
    crop = Column(String(30), index=True)
    modal_price = Column(Float)


class Plan(Base):
    __tablename__ = 'plans'
    id = Column(Integer, primary_key=True)
    district = Column(String(50), index=True)
    crop = Column(String(30))
    acres = Column(Float)
    source = Column(String(10), default='sample')  # 'sample' or 'user'
