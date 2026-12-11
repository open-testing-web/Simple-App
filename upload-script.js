const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");

fileInput.accept = ".pdf,application/pdf";

fileInput.addEventListener("change", function () {
    uploadBtn.style.display =
        fileInput.files.length > 0 ? "inline-block" : "none";
});

uploadBtn.addEventListener("click", async function (event) {
    event.preventDefault();

    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a PDF first.");
        return;
    }

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        alert("Only PDF files are supported.");
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = "Uploading...";

    try {
        const uniqueName = `${crypto.randomUUID()}-${file.name}`;

        const { data, error } = await supabaseClient
            .storage
            .from("cube-storage")
            .upload(uniqueName, file, {
                contentType: "application/pdf",
                upsert: false
            });

        if (error) {
            throw error;
        }

        alert("PDF uploaded successfully!");

        fileInput.value = "";
        uploadBtn.style.display = "none";

    } catch (error) {
        alert("Upload failed: " + error.message);
    }

    uploadBtn.disabled = false;
    uploadBtn.textContent = "Upload";
});