var objJSON;
const xhr = new XMLHttpRequest();

// Modyfikacja
/*---------------------------------------------------------------------------------------------------*/
// Rejestracja
function _register() {       
   const username = document.getElementById('username').value;
   const email = document.getElementById('email').value;
   const password = document.getElementById('password').value;

   if (!email || !password) {
      alert("Email i hasło są wymagane.");
      return;
   }

   const body = JSON.stringify({
      username: username,
      email: email,
      password: password
   });

   xhr.open("POST", "http://localhost:3009/register", true);
   xhr.setRequestHeader('Content-Type', 'application/json');

   xhr.addEventListener("load", e => {
      if (xhr.status == 200) {
         objJSON = JSON.parse(xhr.response);
         localStorage.setItem('accessToken', objJSON.accessToken);
         localStorage.setItem('refreshToken', objJSON.refreshToken);
         window.location.reload();
      } else if (xhr.status == 409) {
         alert("Podany email jest już zajęty.");
      } else {
         alert(xhr.status);
      }
   })

   xhr.send(body);
}

// Usuniecie konta
function _deleteUser() {       
   const accessToken = localStorage.getItem('accessToken');
   const refreshToken = localStorage.getItem('accessToken');

   if (!accessToken) {
      refreshToken();
   } else {
      const body = JSON.stringify({ refreshToken });

      xhr.open("DELETE", "http://localhost:3009/user", true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);

      xhr.addEventListener("load", () => {
         if (xhr.status === 200) {
            alert("Konto usunięte.");
            localStorage.clear();
            window.location.reload();
         } else {
            alert(xhr.status);
         }
      });

      xhr.send(body);
   }
}

// Logowanie
/*---------------------------------------------------------------------------------------------------*/
// Logowanie
function _login() {       
   const email = document.getElementById('email').value;
   const pass = document.getElementById('pass').value;

   if (!email || !pass) {
      alert("Email i hasło są wymagane.");
      return;
   }

   const body = JSON.stringify({
      email: email,
      pass: pass
   });

   xhr.open("POST", "http://localhost:3009/login", true);
   xhr.setRequestHeader('Content-Type', 'application/json');

   xhr.addEventListener("load", e => {
      if (xhr.status == 200) {
         objJSON = JSON.parse(xhr.response);
         localStorage.setItem('accessToken', objJSON.accessToken);
         localStorage.setItem('refreshToken', objJSON.refreshToken);
         window.location.reload();
      } else {
         alert('Nazwa użytkownika lub hasło jest niepoprawne.');
      }
   })

   xhr.send(body);
}

// Wylogowanie
function _logout() {
   const refreshToken = localStorage.getItem('refreshToken');

   const body = JSON.stringify({
       refreshToken: refreshToken
   });

   const xhr = new XMLHttpRequest();
   xhr.open("POST", "http://localhost:3009/logout", true);
   xhr.setRequestHeader('Content-Type', 'application/json');

   xhr.addEventListener("load", () => {
       if (xhr.status === 200 || xhr.status === 403) {
         alert("Użytkownik wylogowany");
         localStorage.clear();
         window.location.reload();
       } else {
           alert("Błąd podczas wylogowywania.");
       }
   });

   xhr.send(body);
}

// Tokeny
/*---------------------------------------------------------------------------------------------------*/
// Odświeżenie tokenu
function refreshToken() {
   const refreshToken = localStorage.getItem('refreshToken');

   if (!refreshToken) {
      alert("Proszę się zalogować ponownie.");
      window.location.href = 'login.html';
      return;
   }

   const body = JSON.stringify({ refreshToken });

   xhr.open("POST", "http://localhost:3009/refresh_token", true);
   xhr.setRequestHeader('Content-Type', 'application/json');

   xhr.addEventListener("load", () => {
      if (xhr.status === 200) {
         alert("Odświeżanie tokenu. Proszę spróbować ponownie.");
         objJSON = JSON.parse(xhr.responseText);
         localStorage.setItem('accessToken', objJSON.accessToken);
         window.location.reload();
      } else {
         alert("Błąd podczas odświeżania tokena. Proszę się zalogować ponownie.");
         localStorage.removeItem('refreshToken');
         window.location.href = 'login.html';
      }
   });

   xhr.send(body);
}

// Parametry
/*---------------------------------------------------------------------------------------------------*/
// Zapis parametrów
function _saveParams() {       
   const accessToken = localStorage.getItem('accessToken');

   const angle = document.getElementById('katPadania').value;
   const n1 = document.getElementById('n1').value;
   const n2 = document.getElementById('n2').value;

   const body = JSON.stringify({
      angle: angle,
      n1: n1,
      n2: n2
   });

   if (accessToken) {
      xhr.open("POST", "http://localhost:3009/params", true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);

      xhr.addEventListener("load", () => {
         if (xhr.status === 200) {
            alert("Zapisano parametry");
         } else if (xhr.status === 403){
            refreshToken();
         } else {
            alert(xhr.status);
         }
      });

      xhr.send(body);

   } else refreshToken();
}

// Wczytanie parametrów
function _loadParams() {       
   const accessToken = localStorage.getItem('accessToken');

   const angle = document.getElementById('katPadania');
   const n1 = document.getElementById('n1');
   const n2 = document.getElementById('n2');

   if (accessToken) {
      xhr.open("GET", "http://localhost:3009/params", true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);

      xhr.addEventListener("load", () => {
         if (xhr.status === 200) {
            objJSON = JSON.parse(xhr.responseText);
            if (objJSON.angle) localStorage.setItem('angle', objJSON.angle);
            if (objJSON.n1) localStorage.setItem('n1', objJSON.n1);
            if (objJSON.n2) localStorage.setItem('n2', objJSON.n2);
            window.location.reload();
         } else if (xhr.status === 403){
            refreshToken();
         } else {
            alert(xhr.status);
         }
      });

      xhr.send(null);
   } else refreshToken();
}