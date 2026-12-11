document.addEventListener("DOMContentLoaded", function () {

    const fileList = document.getElementById("fileList");
    const fileStatus = document.getElementById("fileStatus");
    const searchBox = document.getElementById("searchBox");

    const previewModal = document.getElementById("previewModal");
    const previewTitle = document.getElementById("previewTitle");
    const closePreview = document.getElementById("closePreview");

    let documents = [];
    let previewURL = null;

    function displayName(name) {
        return name.replace(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i,
            ""
        );
    }

    async function loadDocuments() {
        fileStatus.textContent = "Loading documents...";
        fileList.innerHTML = "";

        try {
            if (typeof supabaseClient === "undefined") {
                throw new Error("Supabase client not found.");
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
            fileStatus.textContent = "Error loading documents: " + error.message;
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

        fileStatus.textContent = files.length + " PDF document(s) found.";

        files.forEach(file => {
            const card = document.createElement("div");
            card.className = "document-card";

            const info = document.createElement("div");
            info.className = "document-info";

            const icon = document.createElement("div");
            icon.className = "document-icon";
            icon.textContent = "PDF";

            const details = document.createElement("div");
            details.className = "document-details";

            const name = document.createElement("div");
            name.className = "document-name";
            name.textContent = displayName(file.name);

            const type = document.createElement("div");
            type.className = "document-type";
            type.textContent = "PDF Document";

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

        const frame = document.getElementById("previewFrame");
        frame.src = "about:blank";

        previewModal.style.display = "flex";

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }

        try {
            const pdf = await getPDF(fileName);

            previewURL = URL.createObjectURL(pdf);
            frame.src = previewURL;

        } catch (error) {
            console.error("Preview Error:", error);
            frame.src = "about:blank";
            fileStatus.textContent = "Preview failed: " + error.message;
            previewModal.style.display = "none";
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
            }, 2000);

            fileStatus.textContent = "Download started.";

        } catch (error) {
            console.error("Download Error:", error);
            fileStatus.textContent = "Download failed: " + error.message;
        }
    }

    function closePreviewWindow() {
        previewModal.style.display = "none";

        const frame = document.getElementById("previewFrame");
        frame.src = "about:blank";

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