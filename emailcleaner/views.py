import json
import os
import pickle

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ML_DIR = os.path.join(BASE_DIR, "ml")

with open(os.path.join(ML_DIR, "model.pkl"), "rb") as f:
    model = pickle.load(f)

with open(os.path.join(ML_DIR, "vectorizer.pkl"), "rb") as f:
    vectorizer = pickle.load(f)


@csrf_exempt
def classify_email(request):

    if request.method == "POST":

        data = json.loads(request.body.decode("utf-8"))

        sender = data.get("sender", "")
        subject = data.get("subject", "")

        text = sender + " " + subject

        X = vectorizer.transform([text])
        prediction = model.predict(X)[0]

        return JsonResponse({
            "category": prediction
        })

    return JsonResponse({"error": "Invalid request"})
