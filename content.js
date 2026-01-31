console.log("Gmail AI Cleaner loaded");

let processed = new Set();

function moveToBin(row) {

    // select the mail
    const checkbox = row.querySelector('div[role="checkbox"]');
    if (checkbox) checkbox.click();

    // small delay so gmail registers selection
    setTimeout(() => {

        // delete (move to bin) button
        const deleteBtn = document.querySelector('div[role="button"][data-tooltip="Delete"]')
            || document.querySelector('div[aria-label="Delete"]');


        if (deleteBtn) {
            deleteBtn.click();
            console.log("Moved to bin");
        } else {
            console.log("Delete button not found");
        }

    }, 400);
}

function sendToAI(sender, subject, row) {

    chrome.runtime.sendMessage({
        type: "CLASSIFY_EMAIL",
        payload: {
            sender: sender,
            subject: subject
        }
    }, (response) => {

        if (!response || !response.success) {
            console.log("AI request failed");
            return;
        }

        const result = response.data.category;
        console.log("AI Result:", result);

        if (result === "unwanted") {
            moveToBin(row);
        }
    });
}

function readInbox() {

    const rows = document.querySelectorAll("tr.zA");
    if (!rows || rows.length === 0) return;

    rows.forEach((row) => {

        const subjectEl = row.querySelector(".bog");
        const senderEl  = row.querySelector(".yX.xY .yW span");

        const subject = subjectEl ? subjectEl.innerText.trim() : "";
        const sender  = senderEl ? senderEl.innerText.trim() : "";

        if (!subject && !sender) return;

        const id = sender + "||" + subject;

        if (processed.has(id)) return;
        processed.add(id);

        console.log("NEW EMAIL DETECTED");
        console.log("Sender:", sender);
        console.log("Subject:", subject);

        sendToAI(sender, subject, row);
    });
}

// initial scan
setTimeout(readInbox, 4000);

// observe gmail
const observer = new MutationObserver(() => {
    readInbox();
});

observer.observe(document.documentElement, {
    childList: true,
    subtree: true
});
