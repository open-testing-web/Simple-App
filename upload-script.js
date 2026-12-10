
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");

if (!fileInput || !uploadBtn) {
    console.error("Upload elements could not be found.");
} else {

    fileInput.addEventListener("change", function () {
        uploadBtn.style.display = fileInput.files.length > 0
            ? "inline-block"
            : "none";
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

            // Generate the public URL
            const { data: urlData } = supabaseClient
                .storage
                .from("cube-docs")
                .getPublicUrl(uniqueName);

            const fileURL = urlData.publicUrl;

            if (!fileURL || !fileURL.startsWith("https://")) {
                throw new Error("Could not generate a valid file URL.");
            }

            console.log("Uploaded file:", data.path);
            console.log("File URL:", fileURL);

            showToast({
                type: "success",
                title: "Upload Complete",
                message: "Your document has been uploaded successfully!"
            });

            // Make the URL available to other scripts
            window.lastUploadedFile = {
                name: file.name,
                path: data.path,
                url: fileURL
            };

            fileInput.value = "";
            uploadBtn.style.display = "none";

        } catch (error) {
            console.error("Upload error:", error);

            showToast({
                type: "error",
                title: "Upload Failed",
                message: error.message || "Something went wrong while uploading."
            });

        } finally {
            uploadBtn.disabled = false;
            uploadBtn.textContent = "Upload";
        }
    });
}
