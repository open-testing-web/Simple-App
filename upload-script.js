
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");

fileInput.addEventListener("change", function () {
    if (fileInput.files.length > 0) {
        uploadBtn.style.display = "inline-block";
    } else {
        uploadBtn.style.display = "none";
    }
});

uploadBtn.addEventListener("click", async function (event) {
    event.preventDefault();

    const file = fileInput.files[0];

    if (!file) {
        showToast(notifications.uploadError);
        return;
    }

    if (!file.name.toLowerCase().endsWith(".txt")) {
        showToast(notifications.uploadError);
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = "Uploading...";

    try {
        const uniqueName = `${crypto.randomUUID()}-${file.name}`;

        const { data, error } = await supabaseClient
            .storage
            .from("cube-docs")
            .upload(uniqueName, file, {
                contentType: "text/plain",
                upsert: false
            });

        if (error) {
            throw error;
        }

        showToast({
            title: "Upload successful!",
            message: "Your document has been uploaded to CUBE.",
            icon: "✓"
        });

        fileInput.value = "";
        uploadBtn.style.display = "none";

    } catch (error) {
        console.error("Upload error:", error);

        showToast({
            title: "Upload failed",
            message: error.message || "Something went wrong while uploading.",
            icon: "!"
        });

    } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = "Upload";
    }
});
