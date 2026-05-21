import json
from datetime import datetime, date, timedelta
from flask import Blueprint, render_template, request, jsonify, redirect, url_for, flash
from flask_login import login_required, current_user
from backend import db
from backend.models import User, HealthLog, ProductivityLog

main = Blueprint("main", __name__, template_folder="../frontend/templates")


@main.route("/")
def index():
    if current_user.is_authenticated:
        return redirect(url_for("main.dashboard"))
    return redirect(url_for("auth.login"))


@main.route("/dashboard")
@login_required
def dashboard():
    today = date.today()

    # Get last 7 days of health logs
    week_ago = today - timedelta(days=6)
    health_logs = (
        HealthLog.query.filter(
            HealthLog.user_id == current_user.id,
            HealthLog.log_date >= week_ago,
            HealthLog.log_date <= today,
        )
        .order_by(HealthLog.log_date)
        .all()
    )

    # Get today's log or create empty
    today_log = HealthLog.query.filter_by(
        user_id=current_user.id, log_date=today
    ).first()

    # Get productivity logs for today
    today_productivity = ProductivityLog.query.filter_by(
        user_id=current_user.id, log_date=today
    ).all()

    return render_template(
        "dashboard.html",
        today=today,
        health_logs=health_logs,
        today_log=today_log,
        today_productivity=today_productivity,
        user=current_user,
    )


# ============ API ROUTES ============


@main.route("/api/health/<string:metric>", methods=["GET", "POST", "DELETE"])
@login_required
def api_health_metric(metric):
    today = date.today()

    if request.method == "DELETE":
        # Delete today's log entry for this metric
        log = HealthLog.query.filter_by(
            user_id=current_user.id, log_date=today
        ).first()
        if not log:
            return jsonify({"error": "No log found for today"}), 404

        db.session.delete(log)
        db.session.commit()
        return jsonify({"success": True, "message": "Entry deleted successfully"})

    if request.method == "POST":
        data = request.json

        # Find or create today's log
        log = HealthLog.query.filter_by(
            user_id=current_user.id, log_date=today
        ).first()

        if not log:
            log = HealthLog(user_id=current_user.id, log_date=today)
            db.session.add(log)

        # Update based on metric
        if metric == "sleep":
            log.sleep_bedtime = data.get("sleep_bedtime")
            log.sleep_waketime = data.get("sleep_waketime")
            log.sleep_hours = data.get("sleep_hours")

            # Calculate sleep consistency score
            goal_bedtime = current_user.goal_sleep_bedtime or "23:00"
            goal_waketime = current_user.goal_sleep_waketime or "07:00"
            score = calculate_sleep_consistency(
                log.sleep_bedtime, log.sleep_waketime, goal_bedtime, goal_waketime
            )
            log.sleep_consistency_score = score

        elif metric == "stress":
            stress_level = data.get("stress_level")
            if stress_level is not None:
                log.stress_level = max(1, min(10, int(stress_level)))  # Clamp 1-10

        elif metric == "screen_time":
            log.screen_time_total_min = data.get("screen_time_total_min")
            per_app = data.get("screen_time_per_app")
            if per_app:
                log.screen_time_per_app = json.dumps(per_app)

        elif metric == "steps":
            log.steps = data.get("steps")

        elif metric == "calories":
            log.calories_consumed = data.get("calories_consumed")

        elif metric == "exercise":
            log.exercise_weight_training_min = data.get("exercise_weight_training_min", 0)
            log.exercise_cardio_min = data.get("exercise_cardio_min", 0)
            log.exercise_outdoor_min = data.get("exercise_outdoor_min", 0)

        elif metric == "weight":
            log.weight_lbs = data.get("weight_lbs")
            log.body_fat_pct = data.get("body_fat_pct")

        elif metric == "hydration":
            hydration_level = data.get("hydration_level")
            if hydration_level is not None:
                log.hydration_level = max(1, min(10, int(hydration_level)))  # Clamp 1-10

        db.session.commit()
        return jsonify({"success": True, "message": "Saved successfully"})

    # GET: retrieve data for the metric
    log = HealthLog.query.filter_by(
        user_id=current_user.id, log_date=today
    ).first()

    if not log:
        return jsonify({
            "steps": None,
            "sleep_bedtime": None,
            "sleep_waketime": None,
            "sleep_hours": None,
            "sleep_consistency_score": None,
            "stress_level": None,
            "calories_consumed": None,
            "exercise_weight_training_min": None,
            "exercise_cardio_min": None,
            "exercise_outdoor_min": None,
            "screen_time_total_min": None,
            "screen_time_per_app": None,
            "weight_lbs": None,
            "body_fat_pct": None,
            "hydration_level": None,
        })

    result = log.to_dict()

    # Parse per-app JSON if exists
    if result.get("screen_time_per_app"):
        try:
            result["screen_time_per_app"] = json.loads(result["screen_time_per_app"])
        except (json.JSONDecodeError, TypeError):
            result["screen_time_per_app"] = {}

    return jsonify(result)


@main.route("/api/health/history/<string:metric>")
@login_required
def api_health_history(metric):
    days = request.args.get("days", 30, type=int)
    start_date = date.today() - timedelta(days=days - 1)

    logs = HealthLog.query.filter(
        HealthLog.user_id == current_user.id,
        HealthLog.log_date >= start_date,
        HealthLog.log_date <= date.today(),
    ).order_by(HealthLog.log_date).all()

    data = []
    for log in logs:
        entry = {
            "date": log.log_date.isoformat(),
            "label": log.log_date.strftime("%m/%d"),
        }

        if metric == "sleep_consistency":
            entry["value"] = log.sleep_consistency_score
        elif metric == "sleep_hours":
            entry["value"] = log.sleep_hours
        elif metric == "sleep":
            entry["sleep_hours"] = log.sleep_hours
            entry["sleep_consistency_score"] = log.sleep_consistency_score
        elif metric == "stress":
            entry["value"] = log.stress_level
        elif metric == "screen_time":
            entry["value"] = log.screen_time_total_min
        elif metric == "steps":
            entry["value"] = log.steps
        elif metric == "calories":
            entry["value"] = log.calories_consumed
        elif metric == "weight":
            entry["value"] = log.weight_lbs
        elif metric == "hydration":
            entry["value"] = log.hydration_level
        elif metric == "exercise":
            total = (log.exercise_weight_training_min or 0) + \
                    (log.exercise_cardio_min or 0) + \
                    (log.exercise_outdoor_min or 0)
            entry["value"] = total

        data.append(entry)

    return jsonify(data)


@main.route("/api/health/log/<int:log_id>", methods=["DELETE"])
@login_required
def api_delete_health_log(log_id):
    log = HealthLog.query.get(log_id)
    if not log:
        return jsonify({"error": "Log not found"}), 404

    if log.user_id != current_user.id:
        return jsonify({"error": "Unauthorized"}), 403

    db.session.delete(log)
    db.session.commit()
    return jsonify({"success": True, "message": "Log deleted successfully"})


@main.route("/api/productivity/today", methods=["GET", "POST"])
@login_required
def api_productivity_today():
    today = date.today()

    if request.method == "POST":
        data = request.json
        action = data.get("action")

        if action == "start":
            log = ProductivityLog(
                user_id=current_user.id,
                log_date=today,
                category=data.get("category", "General"),
                started_at=datetime.now(),
            )
            db.session.add(log)
            db.session.commit()
            return jsonify({"success": True, "log_id": log.id})

        elif action == "stop":
            log_id = data.get("log_id")
            log = ProductivityLog.query.get(log_id)
            if log:
                log.ended_at = datetime.now()
                minutes = int((log.ended_at - log.started_at).total_seconds() / 60)
                log.minutes_tracked = max(log.minutes_tracked, minutes)
                db.session.commit()
            return jsonify({"success": True})

        elif action == "add":
            log = ProductivityLog(
                user_id=current_user.id,
                log_date=today,
                category=data.get("category", "General"),
                minutes_tracked=data.get("minutes_tracked", 0),
            )
            db.session.add(log)
            db.session.commit()
            return jsonify({"success": True, "log_id": log.id})

    # GET: today's productivity logs
    logs = ProductivityLog.query.filter_by(
        user_id=current_user.id, log_date=today
    ).all()
    return jsonify([log.to_dict() for log in logs])


@main.route("/api/productivity/history")
@login_required
def api_productivity_history():
    days = request.args.get("days", 7, type=int)
    start_date = date.today() - timedelta(days=days - 1)

    logs = ProductivityLog.query.filter(
        ProductivityLog.user_id == current_user.id,
        ProductivityLog.log_date >= start_date,
        ProductivityLog.log_date <= date.today(),
    ).all()

    # Group by date and category
    result = {}
    for log in logs:
        date_key = log.log_date.isoformat()
        if date_key not in result:
            result[date_key] = {"date": date_key, "categories": {}}
        cat = log.category
        if cat not in result[date_key]["categories"]:
            result[date_key]["categories"][cat] = 0
        result[date_key]["categories"][cat] += log.minutes_tracked

    return jsonify(list(result.values()))


@main.route("/api/user/goals", methods=["GET", "PUT"])
@login_required
def api_user_goals():
    if request.method == "PUT":
        data = request.json
        user = current_user

        goal_fields = [
            "goal_daily_steps",
            "goal_sleep_bedtime",
            "goal_sleep_waketime",
            "goal_stress_target",
            "goal_screen_time_max",
            "goal_calories_daily",
            "goal_exercise_min_per_day",
            "goal_exercise_days_per_week",
        ]

        for field in goal_fields:
            if field in data:
                setattr(user, field, data[field])

        db.session.commit()
        return jsonify({"success": True, "user": user.to_dict()})

    return jsonify(user.to_dict())


# ============ HELPER FUNCTIONS ============


def calculate_sleep_consistency(actual_bedtime, actual_waketime, goal_bedtime, goal_waketime):
    """
    Calculate sleep consistency score from 0-10.
    Results are an average calculation of the % (multiplied by 10) of days
    where either the user woke up or went to bed within an hour of their target times.
    """
    if not actual_bedtime or not actual_waketime:
        return 0

    try:
        # Parse times
        actual_bed_parts = actual_bedtime.split(":")
        goal_bed_parts = goal_bedtime.split(":")
        actual_wake_parts = actual_waketime.split(":")
        goal_wake_parts = goal_waketime.split(":")

        if len(actual_bed_parts) < 2 or len(goal_bed_parts) < 2:
            return 0
        if len(actual_wake_parts) < 2 or len(goal_wake_parts) < 2:
            return 0

        actual_bed_h = int(actual_bed_parts[0])
        actual_bed_m = int(actual_bed_parts[1])
        goal_bed_h = int(goal_bed_parts[0])
        goal_bed_m = int(goal_bed_parts[1])

        actual_wake_h = int(actual_wake_parts[0])
        actual_wake_m = int(actual_wake_parts[1])
        goal_wake_h = int(goal_wake_parts[0])
        goal_wake_m = int(goal_wake_parts[1])

        # Calculate minutes from midnight
        actual_bed_min = actual_bed_h * 60 + actual_bed_m
        goal_bed_min = goal_bed_h * 60 + goal_bed_m
        actual_wake_min = actual_wake_h * 60 + actual_wake_m
        goal_wake_min = goal_wake_h * 60 + goal_wake_m

        # Check if within 1 hour (60 minutes)
        bed_diff = abs(actual_bed_min - goal_bed_min)
        wake_diff = abs(actual_wake_min - goal_wake_min)

        # Handle midnight wrap-around
        if bed_diff > 720:  # More than 12 hours
            bed_diff = 1440 - bed_diff
        if wake_diff > 720:
            wake_diff = 1440 - wake_diff

        # Calculate score
        points = 0
        if bed_diff <= 60:
            points += 1
        if wake_diff <= 60:
            points += 1

        # Max 2 points, scale to 0-10
        score = (points / 2) * 10

        return round(score, 1)

    except (ValueError, IndexError):
        return 0