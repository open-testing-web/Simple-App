
const fileList = document.getElementById("fileList");
const fileStatus = document.getElementById("fileStatus");
const searchBox = document.getElementById("searchBox");

let uploadedFiles = [];

async function loadFiles() {
    fileStatus.textContent = "Loading documents...";
    fileList.replaceChildren();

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

        uploadedFiles = data.filter(file =>
            file.name && file.name.toLowerCase().endsWith(".txt")
        );

        displayFiles(uploadedFiles);

    } catch (error) {
        console.error("Document loading error:", error);
        fileStatus.textContent =
            "Could not load documents: " + error.message;
    }
}

function displayFiles(files) {
    fileList.replaceChildren();

    if (files.length === 0) {
        fileStatus.textContent = "No documents found.";
        return;
    }

    fileStatus.textContent =
        `Showing ${files.length} document(s).`;

    files.forEach(file => {
        const fileBox = document.createElement("div");
        fileBox.className = "docs-file";

        const name = document.createElement("span");
        name.textContent = file.name;

        const openButton = document.createElement("button");
        openButton.textContent = "Open";

        openButton.addEventListener("click", async () => {
            openButton.disabled = true;
            openButton.textContent = "Loading...";

            try {
                const { data, error } = await supabaseClient
                    .storage
                    .from("cube-storage")
                    .createSignedUrl(file.name, 3600);

                if (error) {
                    throw error;
                }

                window.open(
                    data.signedUrl,
                    "_blank",
                    "noopener"
                );

            } catch (error) {
                console.error("File opening error:", error);
                alert("Could not open file: " + error.message);

            } finally {
                openButton.disabled = false;
                openButton.textContent = "Open";
            }
        });

        fileBox.appendChild(name);
        fileBox.appendChild(openButton);
        fileList.appendChild(fileBox);
    });
}

searchBox.addEventListener("input", () => {
    const search = searchBox.value.toLowerCase();

    const filteredFiles = uploadedFiles.filter(file =>
        file.name.toLowerCase().includes(search)
    );

    displayFiles(filteredFiles);
});

loadFiles();
