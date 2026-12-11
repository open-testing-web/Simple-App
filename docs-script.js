
(() => {
    const fileList = document.getElementById("fileList");
    const fileStatus = document.getElementById("fileStatus");
    const searchBox = document.getElementById("searchBox");

    let documents = [];
    let selectedCategory = "All";

    const categories = [
        "All",
        "Math",
        "Science",
        "English",
        "History",
        "Technology",
        "Art",
        "Other"
    ];

    const style = document.createElement("style");
    style.textContent = `
        #fileList {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 15px;
            padding-bottom: 180px;
        }

        #categoryFilter {
            margin: 10px 15px;
            padding: 10px;
            border: 2px solid #9ABDDC;
            border-radius: 8px;
            background: #F5FBFF;
            color: #6489a8;
            font-size: 15px;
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

        .cube-document-category {
            color: #6489a8;
            background: #d1e8fa;
            border-radius: 6px;
            display: inline-block;
            padding: 4px 8px;
            margin-top: 7px;
            font-size: 12px;
        }

        .cube-download-button {
            flex-shrink: 0;
            min-width: 110px;
            height: 40px;
        }

        @media (max-width: 600px) {
            .cube-document {
                align-items: flex-start;
                flex-direction: column;
            }

            .cube-download-button {
                width: 100%;
            }
        }
    `;

    document.head.appendChild(style);

    const categoryFilter = document.createElement("select");
    categoryFilter.id = "categoryFilter";

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category === "All"
            ? "All Categories"
            : category;

        categoryFilter.appendChild(option);
    });

    fileList.parentNode.insertBefore(categoryFilter, fileList);

    categoryFilter.addEventListener("change", () => {
        selectedCategory = categoryFilter.value;
        filterDocuments();
    });

    function displayName(name) {
        return name.replace(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i,
            ""
        );
    }

    function getCategory(file) {
        const parts = file.fullPath.split("/");

        if (parts.length > 1 && categories.includes(parts[0])) {
            return parts[0];
        }

        return "Other";
    }

    function formatDate(date) {
        if (!date) return "Upload date unavailable";

        const parsed = new Date(date);

        if (isNaN(parsed.getTime())) {
            return "Upload date unavailable";
        }

        return "Uploaded " + parsed.toLocaleString();
    }

    async function findPDFs(folder = "", depth = 0) {
        if (depth > 8) return [];

        const { data, error } = await supabaseClient
            .storage
            .from("cube-storage")
            .list(folder, {
                limit: 100,
                offset: 0,
                sortBy: {
                    column: "created_at",
                    order: "desc"
                }
            });

        if (error) throw error;

        const results = [];

        for (const item of data || []) {
            const path = folder
                ? folder + "/" + item.name
                : item.name;

            if (!item.id) {
                const nestedFiles = await findPDFs(path, depth + 1);
                results.push(...nestedFiles);
            } else if (item.name.toLowerCase().endsWith(".pdf")) {
                results.push({
                    ...item,
                    fullPath: path
                });
            }
        }

        return results;
    }

    function displayDocuments(files) {
        fileList.innerHTML = "";

        if (files.length === 0) {
            fileStatus.textContent = documents.length === 0
                ? "No PDF documents found."
                : "No documents match your filters.";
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

            const category = document.createElement("div");
            category.className = "cube-document-category";
            category.textContent = getCategory(file);

            details.append(name, date, category);
            info.append(icon, details);

            const downloadButton = document.createElement("button");
            downloadButton.className = "cube-download-button";
            downloadButton.textContent = "Download";

            downloadButton.addEventListener("click", () => {
                downloadFile(file);
            });

            card.append(info, downloadButton);
            fileList.appendChild(card);
        });
    }

    function filterDocuments() {
        const search = searchBox.value.toLowerCase().trim();

        const filtered = documents.filter(file => {
            const matchesSearch = displayName(file.name)
                .toLowerCase()
                .includes(search);

            const matchesCategory =
                selectedCategory === "All" ||
                getCategory(file) === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        displayDocuments(filtered);
    }

    async function downloadFile(file) {
        fileStatus.textContent =
            "Preparing " + displayName(file.name) + "...";

        try {
            const { data, error } = await supabaseClient
                .storage
                .from("cube-storage")
                .download(file.fullPath);

            if (error) throw error;

            const url = URL.createObjectURL(data);
            const link = document.createElement("a");

            link.href = url;
            link.download = displayName(file.name);

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 60000);

            fileStatus.textContent = "Download started.";

        } catch (error) {
            console.error("CUBE Download Error:", error);
            fileStatus.textContent =
                "Download failed: " + error.message;
        }
    }

    async function loadDocuments() {
        fileStatus.textContent = "Connecting to document storage...";
        fileList.innerHTML = "";

        try {
            if (typeof supabaseClient === "undefined") {
                throw new Error(
                    "Supabase client was not initialized. Check supabase.js."
                );
            }

            documents = await findPDFs();

            filterDocuments();

        } catch (error) {
            console.error("CUBE Docs Error:", error);

            fileStatus.textContent =
                "Unable to load documents: " + error.message;
        }
    }

    searchBox.addEventListener("input", filterDocuments);

    loadDocuments();
})();
