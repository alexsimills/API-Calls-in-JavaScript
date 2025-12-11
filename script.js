
const API_BASE = "https://jsonplaceholder.typicode.com";

const btnFetch = document.getElementById("btnFetch");
const btnXHR = document.getElementById("btnXHR");
const resultContent = document.getElementById("resultContent");
const resultError = document.getElementById("resultError");

const postForm = document.getElementById("postForm");
const postMessage = document.getElementById("postMessage");
const postError = document.getElementById("postError");


const updateForm = document.getElementById("updateForm");
const updateMessage = document.getElementById("updateMessage");
const updateError = document.getElementById("updateError");

function showError(element, message) {
    element.textContent = message;
    element.classList.remove("hidden");
}

function clearError(element) {
    element.textContent = "";
    element.classList.add("hidden");
}

function renderPost(targetElement, data) {
    targetElement.innerHTML = `
        <p><strong>ID:</strong> ${data.id}</p>
        <p><strong>Title:</strong> ${data.title}</p>
        <p><strong>Body:</strong> ${data.body}</p>
    `;
}

btnFetch.addEventListener("click", async () => {
    resultContent.textContent = "Loading post 1...";
    clearError(resultError);

    try {
        const response = await fetch(`${API_BASE}/posts/1`);

        if (!response.ok) {
            // Server-side error (4xx / 5xx)
            throw new Error(`Server error (status ${response.status})`);
        }

        const data = await response.json();
        renderPost(resultContent, data);
    } catch (err) {
        resultContent.textContent = "";
        // Network or other error
        showError(resultError, "Could not fetch the post. " + err.message);
    }
});

btnXHR.addEventListener("click", () => {
    clearError(resultError);
    resultContent.textContent = "Loading post 2...";

    const xhr = new XMLHttpRequest();
    xhr.open("GET", `${API_BASE}/posts/2`);
    xhr.responseType = "json";
    xhr.timeout = 8000; // 8 seconds

    xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
            const data = xhr.response;
            renderPost(resultContent, data);
        } else {
            resultContent.textContent = "";
            showError(
                resultError,
                `Server error while using XHR (status ${xhr.status}).`
            );
        }
    };

    xhr.onerror = () => {
        resultContent.textContent = "";
        showError(resultError, "Network error while using XHR.");
    };

    xhr.ontimeout = () => {
        resultContent.textContent = "";
        showError(resultError, "The request timed out.");
    };

    xhr.send();
});

postForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError(postError);
    postMessage.textContent = "";

    const title = document.getElementById("postTitle").value.trim();
    const body = document.getElementById("postBody").value.trim();

    if (!title || !body) {
        showError(postError, "Please enter both a title and a body.");
        return;
    }

    postMessage.textContent = "Sending POST request...";

    try {
        const response = await fetch(`${API_BASE}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=UTF-8"
            },
            body: JSON.stringify({
                title: title,
                body: body,
                userId: 1
            })
        });

        if (!response.ok) {
            throw new Error(`Server error (status ${response.status})`);
        }

        const data = await response.json();
        postMessage.innerHTML = `
            <p>Post created successfully!</p>
            <p><strong>New ID:</strong> ${data.id}</p>
            <p><strong>Title:</strong> ${data.title}</p>
            <p><strong>Body:</strong> ${data.body}</p>
        `;

        postForm.reset();
    } catch (err) {
        postMessage.textContent = "";
        showError(postError, "Could not create the post. " + err.message);
    }
});

updateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(updateError);
    updateMessage.textContent = "";

    const id = document.getElementById("updateId").value.trim();
    const title = document.getElementById("updateTitle").value.trim();
    const body = document.getElementById("updateBody").value.trim();

    if (!id || !title || !body) {
        showError(updateError, "Please fill in all fields before updating.");
        return;
    }

    updateMessage.textContent = "Sending PUT request...";

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `${API_BASE}/posts/${id}`);
    xhr.setRequestHeader("Content-Type", "application/json; charset=UTF-8");
    xhr.timeout = 8000;

    xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            updateMessage.innerHTML = `
                <p>Post updated successfully!</p>
                <p><strong>ID:</strong> ${data.id}</p>
                <p><strong>Title:</strong> ${data.title}</p>
                <p><strong>Body:</strong> ${data.body}</p>
            `;
            updateForm.reset();
        } else {
            updateMessage.textContent = "";
            showError(
                updateError,
                `Server error while updating post (status ${xhr.status}).`
            );
        }
    };

    xhr.onerror = () => {
        updateMessage.textContent = "";
        showError(updateError, "Network error while updating post.");
    };

    xhr.ontimeout = () => {
        updateMessage.textContent = "";
        showError(updateError, "The update request timed out.");
    };

    xhr.send(
        JSON.stringify({
            id: Number(id),
            title: title,
            body: body,
            userId: 1
        })
    );
});
