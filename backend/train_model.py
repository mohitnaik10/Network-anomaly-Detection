import os
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "dataset", "NSL_clean_10.csv")
MODEL_PATH = os.path.join(BASE_DIR, "model", "rf_model.pkl")

FEATURES = [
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

df = pd.read_csv(DATASET_PATH)

X = df[FEATURES]
y = df["label"]   # 🔥 REQUIRED

# Encode categorical
le_protocol = LabelEncoder()
le_service = LabelEncoder()
le_flag = LabelEncoder()
le_label = LabelEncoder()

X["protocol_type"] = le_protocol.fit_transform(X["protocol_type"])
X["service"] = le_service.fit_transform(X["service"])
X["flag"] = le_flag.fit_transform(X["flag"])

y = le_label.fit_transform(y)

# Train model
model = RandomForestClassifier(n_estimators=100)
model.fit(X, y)

# Save model + encoders
os.makedirs("model", exist_ok=True)

joblib.dump({
    "model": model,
    "le_protocol": le_protocol,
    "le_service": le_service,
    "le_flag": le_flag,
    "le_label": le_label
}, MODEL_PATH)

print("✅ Random Forest model trained & saved")