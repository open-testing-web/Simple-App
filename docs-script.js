const fileList = document.getElementById("fileList");
const fileStatus = document.getElementById("fileStatus");
const searchBox = document.getElementById("searchBox");

const previewModal = document.getElementById("previewModal");
const previewTitle = document.getElementById("previewTitle");
const previewText = document.getElementById("previewText");
const closePreview = document.getElementById("closePreview");

let documents = [];

function displayName(name) {
    return name.replace(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i,
        ""
    );
}

async function loadDocuments() {
    fileStatus.textContent = "Connecting to CUBE storage...";
    fileList.innerHTML = "";

    if (typeof supabaseClient === "undefined") {
        fileStatus.textContent = "Error: Supabase client was not initialized. Check supabase.js.";
        return;
    }

    try {
        const { data, error } = await supabaseClient
            .storage
            .from("cube-storage")
            .list("", {
                limit: 100,
                offset: 0,
                sortBy: {
                    column: "created_at",
                    order: "desc"
                }
            });

        if (error) {
            throw error;
        }

        documents = (data || []).filter(file =>
            file.name &&
            file.name.toLowerCase().endsWith(".txt")
        );

        displayDocuments(documents);

    } catch (error) {
        console.error("CUBE document loading error:", error);
        fileStatus.textContent = "Could not load documents: " + error.message;
    }
}

function displayDocuments(files) {
    fileList.innerHTML = "";

    if (files.length === 0) {
        fileStatus.textContent = documents.length === 0
            ? "No text documents found in CUBE storage."
            : "No documents match your search.";
        return;
    }

    fileStatus.textContent = files.length + " document(s) found.";

    files.forEach(file => {
        const card = document.createElement("div");
        card.className = "document-card";

        const info = document.createElement("div");
        info.className = "document-info";

        const icon = document.createElement("div");
        icon.className = "document-icon";
        icon.textContent = "TXT";

        const details = document.createElement("div");
        details.className = "document-details";

        const name = document.createElement("div");
        name.className = "document-name";
        name.textContent = displayName(file.name);

        const type = document.createElement("div");
        type.className = "document-type";
        type.textContent = "Text document";

        details.appendChild(name);
        details.appendChild(type);

        info.appendChild(icon);
        info.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "document-actions";

        const previewButton = document.createElement("button");
        previewButton.textContent = "Preview";
        previewButton.addEventListener("click", () => {
            previewFile(file.name);
        });

        const downloadButton = document.createElement("button");
        downloadButton.textContent = "Download";
        downloadButton.addEventListener("click", () => {
            downloadFile(file.name);
        });

        actions.appendChild(previewButton);
        actions.appendChild(downloadButton);

        card.appendChild(info);
        card.appendChild(actions);

        fileList.appendChild(card);
    });
}

async function previewFile(fileName) {
    previewTitle.textContent = displayName(fileName);
    previewText.textContent = "Loading preview...";
    previewModal.style.display = "flex";

    try {
        const { data, error } = await supabaseClient
            .storage
            .from("cube-storage")
            .download(fileName);

        if (error) {
            throw error;
        }

        previewText.textContent = await data.text();

    } catch (error) {
        previewText.textContent = "Preview failed: " + error.message;
    }
}

async function downloadFile(fileName) {
    fileStatus.textContent = "Preparing download...";

    try {
        const { data, error } = await supabaseClient
            .storage
            .from("cube-storage")
            .download(fileName);

        if (error) {
            throw error;
        }

        const url = URL.createObjectURL(data);
        const link = document.createElement("a");

        link.href = url;
        link.download = displayName(fileName);

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        fileStatus.textContent = "Download started.";

    } catch (error) {
        fileStatus.textContent = "Download failed: " + error.message;
    }
}

searchBox.addEventListener("input", () => {
    const search = searchBox.value.toLowerCase().trim();

    const filtered = documents.filter(file =>
        displayName(file.name).toLowerCase().includes(search)
    );

    displayDocuments(filtered);
});

closePreview.addEventListener("click", () => {
    previewModal.style.display = "none";
});

previewModal.addEventListener("click", event => {
    if (event.target === previewModal) {
        previewModal.style.display = "none";
    }
});

loadDocuments();
```