document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector(".expert-form");

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const formData = {
            name: document.querySelector('input[name="name"]').value,
            email: document.querySelector('input[name="email"]').value,
            query_type: document.querySelector('select[name="query_type"]').value,
            message: document.querySelector('textarea[name="message"]').value
        };

        console.log("Sending:", formData);

        try {
            const response = await fetch("http://127.0.0.1:5000/submit-expert-query", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            console.log("Response:", result);

            if (result.status === "success") {
                alert("Your request has been submitted successfully!");
                form.reset();
            } else {
                alert("Error: " + result.message);
            }
        } catch (error) {
            console.error(error);
            alert("Server error");
        }
    });
});