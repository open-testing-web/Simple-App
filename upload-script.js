
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const categorySelect = document.getElementById("categorySelect");
const selectedFile = document.getElementById("selectedFile");
const fileName = document.getElementById("fileName");
const clearFile = document.getElementById("clearFile");

fileInput.accept = ".pdf,application/pdf";

fileInput.addEventListener("change", function () {
    const file = fileInput.files[0];

    if (file) {
        fileName.textContent = file.name;
        selectedFile.style.display = "flex";
        uploadBtn.style.display = "inline-block";
    } else {
        selectedFile.style.display = "none";
        uploadBtn.style.display = "none";
    }
});

clearFile.addEventListener("click", function () {
    fileInput.value = "";
    selectedFile.style.display = "none";
    uploadBtn.style.display = "none";
});

uploadBtn.addEventListener("click", async function (event) {
    event.preventDefault();

    const file = fileInput.files[0];
    const category = categorySelect.value;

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
        const filePath = `${category}/${uniqueName}`;

        const { error } = await supabaseClient
            .storage
            .from("cube-storage")
            .upload(filePath, file, {
                contentType: "application/pdf",
                upsert: false
            });

        if (error) {
            throw error;
        }

        alert(`PDF uploaded successfully to ${category}!`);

        fileInput.value = "";
        selectedFile.style.display = "none";
        uploadBtn.style.display = "none";

    } catch (error) {
        alert("Upload failed: " + error.message);
    }

    uploadBtn.disabled = false;
    uploadBtn.textContent = "Upload";
});
