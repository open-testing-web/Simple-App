
/* ==========================================
   OPEN TESTING - TOAST NOTIFICATION SYSTEM
   ========================================== */

// SETTINGS
const toastSettings = {
    duration: 5000,       // Default display time (5 seconds)
    animationDuration: 300,
    position: "top-right"
};


// ==========================================
// NOTIFICATION LIBRARY
// Add new notifications here!
// ==========================================

const notifications = {

    upload: {
        type: "success",
        title: "Upload Complete",
        message: "Your file has been uploaded successfully!"
    },

    uploadError: {
        type: "error",
        title: "Upload Failed",
        message: "Something went wrong while uploading."
    },

    warning: {
        type: "warning",
        title: "Warning",
        message: "Please check your settings."
    },

    info: {
        type: "info",
        title: "Information",
        message: "You have a new notification."
    }

};


// ==========================================
// TOAST CONTAINER
// ==========================================

function getToastContainer() {

    let container = document.getElementById("toastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        document.body.appendChild(container);
    }

    return container;
}


// ==========================================
// DISPLAY NOTIFICATION
// ==========================================

function showToast(notification) {

    if (!notification) {
        console.error("Notification does not exist!");
        return;
    }

    const container = getToastContainer();

    const toast = document.createElement("div");
    toast.className = "toast " + (notification.type || "info");

    const icons = {
        success: "✓",
        error: "✕",
        warning: "!",
        info: "i"
    };

    const icon = icons[notification.type] || "i";

    // Create icon
    const iconElement = document.createElement("span");
    iconElement.className = "toast-icon";
    iconElement.textContent = icon;

    // Create content
    const content = document.createElement("div");
    content.className = "toast-content";

    const title = document.createElement("div");
    title.className = "toast-title";
    title.textContent = notification.title || "Notification";

    const message = document.createElement("div");
    message.className = "toast-message";
    message.textContent = notification.message || "";

    content.appendChild(title);
    content.appendChild(message);

    // Create close button
    const closeButton = document.createElement("button");
    closeButton.className = "toast-close";
    closeButton.textContent = "×";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close notification");

    // Assemble toast
    toast.appendChild(iconElement);
    toast.appendChild(content);
    toast.appendChild(closeButton);

    container.appendChild(toast);

    // Make sure the entrance animation starts
    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    // Remove notification
    let removed = false;

    function removeToast() {

        if (removed) return;
        removed = true;

        toast.classList.remove("show");
        toast.classList.add("hide");

        setTimeout(() => {
            toast.remove();
        }, toastSettings.animationDuration);

    }

    // Close button
    closeButton.addEventListener("click", removeToast);

    // Automatic dismissal
    const duration = notification.duration ?? toastSettings.duration;

    setTimeout(removeToast, Math.max(0, duration));

}


// ==========================================
// BUTTON CONNECTIONS
// ==========================================

// Upload button
document.getElementById("uploadBtn")?.addEventListener("click", () => {
    showToast(notifications.upload);
});


// ==========================================
// EXAMPLE: ADD MORE BUTTONS
// ==========================================

// document.getElementById("downloadBtn")?.addEventListener("click", () => {
//     showToast(notifications.download);
// });


// ==========================================
// MANUAL NOTIFICATION EXAMPLE
// ==========================================

// showToast(notifications.info);
