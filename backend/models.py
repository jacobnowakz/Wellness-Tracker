from datetime import datetime, date
from backend import db, login_manager
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash


@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


class User(UserMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # User goals
    goal_daily_steps = db.Column(db.Integer, default=10000)
    goal_sleep_bedtime = db.Column(db.String(10), default="23:00")  # HH:MM format
    goal_sleep_waketime = db.Column(db.String(10), default="07:00")
    goal_stress_target = db.Column(db.Integer, default=5)
    goal_screen_time_max = db.Column(db.Integer, default=480)  # minutes per day
    goal_calories_daily = db.Column(db.Integer, default=2000)
    goal_exercise_min_per_day = db.Column(db.Integer, default=30)
    goal_exercise_days_per_week = db.Column(db.Integer, default=5)

    # Relationships
    health_logs = db.relationship("HealthLog", backref="user", lazy=True, cascade="all, delete-orphan")
    productivity_logs = db.relationship("ProductivityLog", backref="user", lazy=True, cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "created_at": self.created_at.isoformat(),
            "goal_daily_steps": self.goal_daily_steps,
            "goal_sleep_bedtime": self.goal_sleep_bedtime,
            "goal_sleep_waketime": self.goal_sleep_waketime,
            "goal_stress_target": self.goal_stress_target,
            "goal_screen_time_max": self.goal_screen_time_max,
            "goal_calories_daily": self.goal_calories_daily,
            "goal_exercise_min_per_day": self.goal_exercise_min_per_day,
            "goal_exercise_days_per_week": self.goal_exercise_days_per_week,
        }


class HealthLog(db.Model):
    __tablename__ = "health_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    log_date = db.Column(db.Date, nullable=False, index=True)

    # Steps
    steps = db.Column(db.Integer)

    # Sleep
    sleep_bedtime = db.Column(db.String(10))  # HH:MM
    sleep_waketime = db.Column(db.String(10))  # HH:MM
    sleep_hours = db.Column(db.Float)
    sleep_consistency_score = db.Column(db.Float)

    # Stress (1-10)
    stress_level = db.Column(db.Integer)

    # Calories
    calories_consumed = db.Column(db.Integer)

    # Exercise (stored as JSON-like via dict serialization)
    exercise_weight_training_min = db.Column(db.Integer)
    exercise_cardio_min = db.Column(db.Integer)
    exercise_outdoor_min = db.Column(db.Integer)

    # Screen time
    screen_time_total_min = db.Column(db.Integer)
    screen_time_per_app = db.Column(db.Text)  # JSON string: {"Phone": 120, "PC": 90}

    # Weight
    weight_lbs = db.Column(db.Float)
    body_fat_pct = db.Column(db.Float)

    # Hydration (1-10 scale)
    hydration_level = db.Column(db.Integer)

    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (db.UniqueConstraint("user_id", "log_date", name="unique_user_date"),)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "log_date": self.log_date.isoformat() if self.log_date else None,
            "steps": self.steps,
            "sleep_bedtime": self.sleep_bedtime,
            "sleep_waketime": self.sleep_waketime,
            "sleep_hours": self.sleep_hours,
            "sleep_consistency_score": self.sleep_consistency_score,
            "stress_level": self.stress_level,
            "calories_consumed": self.calories_consumed,
            "exercise_weight_training_min": self.exercise_weight_training_min,
            "exercise_cardio_min": self.exercise_cardio_min,
            "exercise_outdoor_min": self.exercise_outdoor_min,
            "screen_time_total_min": self.screen_time_total_min,
            "screen_time_per_app": self.screen_time_per_app,
            "weight_lbs": self.weight_lbs,
            "body_fat_pct": self.body_fat_pct,
            "hydration_level": self.hydration_level,
        }


class ProductivityLog(db.Model):
    __tablename__ = "productivity_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    log_date = db.Column(db.Date, nullable=False, index=True)
    category = db.Column(db.String(50), nullable=False)  # e.g., "Work", "Studying", "Chores"
    minutes_tracked = db.Column(db.Integer, default=0)
    started_at = db.Column(db.DateTime)
    ended_at = db.Column(db.DateTime)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "log_date": self.log_date.isoformat() if self.log_date else None,
            "category": self.category,
            "minutes_tracked": self.minutes_tracked,
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "ended_at": self.ended_at.isoformat() if self.ended_at else None,
        }