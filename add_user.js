let tempUsers = [];

// Email validation
function validateEmail(email){
let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
return pattern.test(email);
}

// Username validation
function validateUsername(username){
let pattern = /^[a-zA-Z0-9_]{3,20}$/;
return pattern.test(username);
}

// Cancel button function
function goBack() {
    window.location.href = "users.html";
}

document.getElementById("addUserForm").addEventListener("submit", function(e){

e.preventDefault();

let username = document.getElementById("username").value;
let email = document.getElementById("email").value;
let password = document.getElementById("password").value;
let role = document.getElementById("role").value;

fetch("http://127.0.0.1:5000/add_user", {
method: "POST",
credentials: "include",   
headers: {
"Content-Type": "application/json"
},
body: JSON.stringify({
username: username,
email: email,
password: password,
role: role
})
})

.then(res => res.json())

.then(data => {

alert(data.message);

if(data.status === "success"){
window.location.href = "users.html";
}

})

.catch(err => console.log(err));

});