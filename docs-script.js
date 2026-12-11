document.addEventListener("DOMContentLoaded", function () {

    const fileList = document.getElementById("fileList");
    const fileStatus = document.getElementById("fileStatus");
    const searchBox = document.getElementById("searchBox");

    let documents = [];
    let previewURL = null;

    // Create the preview window if it doesn't already exist
    let previewModal = document.getElementById("previewModal");

    if (!previewModal) {
        previewModal = document.createElement("div");
        previewModal.id = "previewModal";
        previewModal.innerHTML = `
            <div class="cube-preview-content">
                <div class="cube-preview-header">
                    <h2 id="previewTitle">PDF Preview</h2>
                    <button id="closePreview">×</button>
                </div>
                <iframe id="previewFrame" title="PDF Preview"></iframe>
            </div>
        `;
        document.body.appendChild(previewModal);
    }

    // Add styling
    const style = document.createElement("style");

    style.textContent = `
        #fileList {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 15px;
            padding-bottom: 180px;
        }

        .cube-document {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            width: 100%;
            box-sizing: border-box;
            padding: 15px;
            background: #F5FBFF;
            border: 2px solid #9ABDDC;
            border-radius: 12px;
        }

        .cube-document-info {
            display: flex;
            align-items: center;
            gap: 15px;
            min-width: 0;
        }

        .cube-pdf-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            min-width: 48px;
            height: 55px;
            background: #d1e8fa;
            color: #6489a8;
            border-radius: 8px;
            font-weight: bold;
        }

        .cube-document-details {
            min-width: 0;
        }

        .cube-document-name {
            color: #6489a8;
            font-size: 17px;
            font-weight: bold;
            overflow-wrap: anywhere;
        }

        .cube-document-date {
            color: #8ba7bf;
            font-size: 13px;
            margin-top: 5px;
        }

        .cube-document-actions {
            display: flex;
            gap: 8px;
            flex-shrink: 0;
        }

        .cube-document-actions button {
            font-size: 15px;
            height: 40px;
        }

        #previewModal {
            display: none;
            position: fixed;
            inset: 0;
            z-index: 100000;
            background: rgba(40, 65, 85, 0.65);
            align-items: center;
            justify-content: center;
            padding: 15px;
            box-sizing: border-box;
        }

        .cube-preview-content {
            display: flex;
            flex-direction: column;
            width: 100%;
            max-width: 1000px;
            height: 85vh;
            background: #F5FBFF;
            border: 3px solid #9ABDDC;
            border-radius: 12px;
            overflow: hidden;
        }

        .cube-preview-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 15px;
            border-bottom: 2px solid #9ABDDC;
        }

        .cube-preview-header h2 {
            color: #6489a8;
            overflow-wrap: anywhere;
        }

        #previewFrame {
            width: 100%;
            flex: 1;
            border: none;
            background: white;
        }

        @media (max-width: 600px) {
            .cube-document {
                align-items: flex-start;
                flex-direction: column;
            }

            .cube-document-actions {
                width: 100%;
            }

            .cube-document-actions button {
                flex: 1;
            }
        }
    `;

    document.head.appendChild(style);

    const previewTitle = document.getElementById("previewTitle");
    const previewFrame = document.getElementById("previewFrame");
    const closePreview = document.getElementById("closePreview");

    function displayName(name) {
        return name.replace(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i,
            ""
        );
    }

    function formatDate(date) {
        if (!date) return "Upload date unavailable";

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            return "Upload date unavailable";
        }

        return "Uploaded " + parsedDate.toLocaleString();
    }

    async function loadDocuments() {
        if (!fileList || !fileStatus) {
            console.error("CUBE: fileList or fileStatus is missing.");
            return;
        }

        fileStatus.textContent = "Loading documents...";
        fileList.innerHTML = "";

        try {
            if (typeof supabaseClient === "undefined") {
                throw new Error("Supabase client was not initialized.");
            }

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

            if (error) throw error;

            documents = (data || []).filter(file =>
                file.name &&
                file.name.toLowerCase().endsWith(".pdf")
            );

            displayDocuments(documents);

        } catch (error) {
            console.error("CUBE Docs Error:", error);
            fileStatus.textContent =
                "Unable to load documents: " + error.message;
        }
    }

    function displayDocuments(files) {
        fileList.innerHTML = "";

        if (files.length === 0) {
            fileStatus.textContent = documents.length === 0
                ? "No PDF documents found."
                : "No documents match your search.";
            return;
        }

        fileStatus.textContent =
            files.length + " PDF document(s) found.";

        files.forEach(file => {

            const card = document.createElement("div");
            card.className = "cube-document";

            const info = document.createElement("div");
            info.className = "cube-document-info";

            const icon = document.createElement("div");
            icon.className = "cube-pdf-icon";
            icon.textContent = "PDF";

            const details = document.createElement("div");
            details.className = "cube-document-details";

            const name = document.createElement("div");
            name.className = "cube-document-name";
            name.textContent = displayName(file.name);

            const date = document.createElement("div");
            date.className = "cube-document-date";
            date.textContent = formatDate(file.created_at);

            details.appendChild(name);
            details.appendChild(date);

            info.appendChild(icon);
            info.appendChild(details);

            const actions = document.createElement("div");
            actions.className = "cube-document-actions";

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

    async function getPDF(fileName) {
        const { data, error } = await supabaseClient
            .storage
            .from("cube-storage")
            .download(fileName);

        if (error) throw error;

        return data;
    }

    async function previewFile(fileName) {
        previewTitle.textContent = displayName(fileName);
        previewModal.style.display = "flex";
        previewFrame.src = "about:blank";

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }

        try {
            const pdf = await getPDF(fileName);

            previewURL = URL.createObjectURL(pdf);
            previewFrame.src = previewURL;

        } catch (error) {
            console.error("PDF Preview Error:", error);
            previewModal.style.display = "none";
            fileStatus.textContent =
                "Preview failed: " + error.message;
        }
    }

    async function downloadFile(fileName) {
        fileStatus.textContent = "Preparing download...";

        try {
            const pdf = await getPDF(fileName);

            const url = URL.createObjectURL(pdf);
            const link = document.createElement("a");

            link.href = url;
            link.download = displayName(fileName);

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 3000);

            fileStatus.textContent = "Download started.";

        } catch (error) {
            console.error("PDF Download Error:", error);
            fileStatus.textContent =
                "Download failed: " + error.message;
        }
    }

    function closePreviewWindow() {
        previewModal.style.display = "none";
        previewFrame.src = "about:blank";

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }
    }

    searchBox.addEventListener("input", () => {
        const search = searchBox.value.toLowerCase().trim();

        const filtered = documents.filter(file =>
            displayName(file.name).toLowerCase().includes(search)
        );

        displayDocuments(filtered);
    });

    closePreview.addEventListener("click", closePreviewWindow);

    previewModal.addEventListener("click", event => {
        if (event.target === previewModal) {
            closePreviewWindow();
        }
    });

    loadDocuments();

});
```