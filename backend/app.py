from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import os
import sqlite3
import random
import joblib
from datetime import datetime
from collections import Counter

app = Flask(__name__)
CORS(app)

TRAIN_COLUMNS = [
    "duration",
    "src_bytes",
    "dst_bytes",
    "count",
    "protocol_type",
    "service",
    "flag",
    "srv_count",
    "same_srv_rate",
    "dst_host_count",
]

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "dataset", "NSL_clean_10.csv")
DB_NAME = os.path.join(BASE_DIR, "results.db")
MODEL_PATH = os.path.join(BASE_DIR, "model", "rf_model.pkl")


# -------------------------------
# DATABASE SETUP
# -------------------------------
def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            source_type TEXT,
            file_name TEXT,
            row_number INTEGER,
            duration REAL,
            src_bytes REAL,
            dst_bytes REAL,
            count_value REAL,
            protocol_type TEXT,
            service TEXT,
            flag TEXT,
            srv_count REAL,
            same_srv_rate REAL,
            dst_host_count REAL,
            result TEXT
        )
    """)

    conn.commit()
    conn.close()


# -------------------------------
# MODEL LOADING
# -------------------------------
def load_model():
    data = joblib.load(MODEL_PATH)

    return (
        data["model"],
        data["le_protocol"],
        data["le_service"],
        data["le_flag"],
        data["le_label"]
    )


# -------------------------------
# HELPER: SAFE DEFAULT CATEGORY
# -------------------------------
def get_safe_label(label_encoder, preferred_value):
    classes = set(label_encoder.classes_)
    if preferred_value in classes:
        return preferred_value
    return label_encoder.classes_[0]


# -------------------------------
# PREPROCESSING
# -------------------------------
def preprocess_input(data):
    data = data.copy()

    numeric_cols = [
        "duration",
        "src_bytes",
        "dst_bytes",
        "count",
        "srv_count",
        "same_srv_rate",
        "dst_host_count",
    ]

    categorical_cols = [
        "protocol_type",
        "service",
        "flag",
    ]

    # Safe defaults that exist in encoder classes
    safe_protocol = get_safe_label(le_protocol, "tcp")
    safe_service = get_safe_label(le_service, "http")
    safe_flag = get_safe_label(le_flag, "SF")

    categorical_defaults = {
        "protocol_type": safe_protocol,
        "service": safe_service,
        "flag": safe_flag,
    }

    auto_filled_columns = []
    repaired_columns = []

    # Add missing numeric columns first as NA, so we can fill with means later
    for col in numeric_cols:
        if col not in data.columns:
            data[col] = pd.NA
            auto_filled_columns.append(col)

    # Add missing categorical columns with safe defaults
    for col in categorical_cols:
        if col not in data.columns:
            data[col] = categorical_defaults[col]
            auto_filled_columns.append(col)

    # Convert numeric columns safely
    for col in numeric_cols:
        original_nulls = data[col].isna().sum()
        data[col] = pd.to_numeric(data[col], errors="coerce")
        after_nulls = data[col].isna().sum()

        # Mean from current file if available, else 0
        col_mean = data[col].mean()
        if pd.isna(col_mean):
            col_mean = 0

        data[col] = data[col].fillna(col_mean)

        if after_nulls > original_nulls or original_nulls > 0:
            repaired_columns.append(col)

    # Clean categorical columns
    valid_protocols = set(le_protocol.classes_)
    valid_services = set(le_service.classes_)
    valid_flags = set(le_flag.classes_)

    data["protocol_type"] = data["protocol_type"].astype(str).str.strip()
    data["service"] = data["service"].astype(str).str.strip()
    data["flag"] = data["flag"].astype(str).str.strip()

    data["protocol_type"] = data["protocol_type"].apply(
        lambda x: x if x in valid_protocols else safe_protocol
    )
    data["service"] = data["service"].apply(
        lambda x: x if x in valid_services else safe_service
    )
    data["flag"] = data["flag"].apply(
        lambda x: x if x in valid_flags else safe_flag
    )

    # Final order
    data = data[TRAIN_COLUMNS]

    warnings = []
    if auto_filled_columns:
        warnings.append(
            f"Missing columns auto-filled: {', '.join(auto_filled_columns)}"
        )
    if repaired_columns:
        repaired_unique = sorted(set(repaired_columns))
        warnings.append(
            f"Invalid/missing numeric values repaired using mean/default: {', '.join(repaired_unique)}"
        )

    return data, warnings


# -------------------------------
# PREDICTION FUNCTION
# -------------------------------
def predict_and_format(data):
    data, warnings = preprocess_input(data)

    X = data[TRAIN_COLUMNS].copy()

    # Encode categorical
    X["protocol_type"] = le_protocol.transform(X["protocol_type"])
    X["service"] = le_service.transform(X["service"])
    X["flag"] = le_flag.transform(X["flag"])

    preds = model.predict(X)

    results = []
    for i, pred in enumerate(preds):
        row = data.iloc[i]
        decoded_label = le_label.inverse_transform([pred])[0]

        results.append({
            "row_number": i + 1,
            "duration": float(row["duration"]),
            "src_bytes": float(row["src_bytes"]),
            "dst_bytes": float(row["dst_bytes"]),
            "count": float(row["count"]),
            "protocol_type": str(row["protocol_type"]),
            "service": str(row["service"]),
            "flag": str(row["flag"]),
            "srv_count": float(row["srv_count"]),
            "same_srv_rate": float(row["same_srv_rate"]),
            "dst_host_count": float(row["dst_host_count"]),
            "prediction": str(decoded_label)
        })

    return results, warnings


# -------------------------------
# SAVE RESULTS
# -------------------------------
def save_results(results, source_type="file", file_name="N/A"):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    for row in results:
        cursor.execute("""
            INSERT INTO results (
                timestamp, source_type, file_name, row_number,
                duration, src_bytes, dst_bytes, count_value,
                protocol_type, service, flag, srv_count,
                same_srv_rate, dst_host_count, result
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            timestamp,
            source_type,
            file_name,
            row["row_number"],
            row["duration"],
            row["src_bytes"],
            row["dst_bytes"],
            row["count"],
            row["protocol_type"],
            row["service"],
            row["flag"],
            row["srv_count"],
            row["same_srv_rate"],
            row["dst_host_count"],
            row["prediction"]
        ))

    conn.commit()
    conn.close()


# -------------------------------
# INIT
# -------------------------------
init_db()
model, le_protocol, le_service, le_flag, le_label = load_model()


# -------------------------------
# ROUTES
# -------------------------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "success",
        "message": "Advanced ML backend running"
    })


@app.route("/demo", methods=["GET"])
def demo():
    try:
        data = pd.read_csv(DATASET_PATH)
        results, warnings = predict_and_format(data)

        save_results(results, source_type="demo")

        labels = [row["prediction"] for row in results]
        summary = {
            "total": len(results),
            "breakdown": dict(Counter(labels))
        }

        return jsonify({
            "source": "demo",
            "summary": summary,
            "rows": results,
            "warnings": warnings
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/predict", methods=["POST"])
def predict():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400

        file = request.files["file"]

        if not file or file.filename == "":
            return jsonify({"error": "Invalid file"}), 400

        data = pd.read_csv(file)

        results, warnings = predict_and_format(data)
        save_results(results, source_type="upload", file_name=file.filename)

        labels = [row["prediction"] for row in results]
        summary = {
            "total": len(results),
            "breakdown": dict(Counter(labels))
        }

        return jsonify({
            "summary": summary,
            "rows": results,
            "warnings": warnings
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/live", methods=["GET"])
def live():
    try:
        live_data = pd.DataFrame([{
            "duration": random.randint(5, 80),
            "src_bytes": random.randint(50, 1200),
            "dst_bytes": random.randint(40, 1000),
            "count": random.randint(1, 40),
            "protocol_type": random.choice(["tcp", "udp"]),
            "service": random.choice(["http", "ftp", "dns"]),
            "flag": random.choice(["SF", "S0", "REJ"]),
            "srv_count": random.randint(1, 40),
            "same_srv_rate": round(random.uniform(0.1, 1.0), 2),
            "dst_host_count": random.randint(1, 60),
        }])

        results, warnings = predict_and_format(live_data)
        save_results(results, source_type="live")

        labels = [row["prediction"] for row in results]
        summary = {
            "total": len(results),
            "breakdown": dict(Counter(labels))
        }

        return jsonify({
            "summary": summary,
            "rows": results,
            "warnings": warnings
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/history", methods=["GET"])
def history():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM results ORDER BY id DESC LIMIT 50")
    rows = cursor.fetchall()
    conn.close()

    return jsonify({"rows": rows})


if __name__ == "__main__":
    app.run(debug=True)