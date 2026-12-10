
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const selectedFile = document.getElementById("selectedFile");
const fileName = document.getElementById("fileName");
const clearFile = document.getElementById("clearFile");

function updateFileDisplay() {
    const file = fileInput.files[0];

    if (file) {
        fileName.textContent = file.name;
        selectedFile.style.display = "flex";
        uploadBtn.style.display = "inline-block";
    } else {
        selectedFile.style.display = "none";
        uploadBtn.style.display = "none";
    }
}

fileInput.addEventListener("change", updateFileDisplay);

clearFile.addEventListener("click", function () {
    fileInput.value = "";
    updateFileDisplay();
});

uploadBtn.addEventListener("click", async function (event) {
    event.preventDefault();

    const file = fileInput.files[0];

    if (!file) {
        showToast(notifications.uploadError);
        return;
    }

    if (!file.name.toLowerCase().endsWith(".txt")) {
        showToast({
            type: "error",
            title: "Invalid File",
            message: "Only .txt files are allowed."
        });
        return;
    }

    if (!window.supabase) {
        showToast({
            type: "error",
            title: "Connection Error",
            message: "The Supabase library did not load."
        });
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = "Uploading...";

    try {
        const uniqueName = `${crypto.randomUUID()}-${file.name}`;

        const { data, error } = await supabaseClient
            .storage
            .from("upload")
            .upload(uniqueName, file, {
                contentType: "text/plain",
                upsert: false
            });

        if (error) {
    console.log("SUPABASE UPLOAD ERROR:", error);

    alert(
        "Upload Error\n\n" +
        "Message: " + error.message + "\n" +
        "Status: " + error.statusCode + "\n" +
        "Error: " + error.error
    );

    throw error;
}

        showToast({
            type: "success",
            title: "Upload Complete",
            message: "Your document has been uploaded successfully!"
        });

        window.lastUploadedFile = {
            name: file.name,
            path: data.path
        };

        fileInput.value = "";
        updateFileDisplay();

    } catch (error) {
        console.error("Upload error:", error);

        showToast({
            type: "error",
            title: "Upload Failed",
            message: error.message || "Something went wrong."
        });

        console.log("Error details:", {
            statusCode: error.statusCode,
            error: error.error
        });

    } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = "Upload";
    }
});
