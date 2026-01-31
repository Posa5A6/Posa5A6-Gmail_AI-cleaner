chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if (message.type === "CLASSIFY_EMAIL") {

        fetch("http://127.0.0.1:8000/api/classify-email/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(message.payload)
        })
        .then(res => res.json())
        .then(data => {
            sendResponse({ success: true, data: data });
        })
        .catch(err => {
            console.error("Background API error:", err);
            sendResponse({ success: false });
        });

        return true; // keep channel open
    }
});
