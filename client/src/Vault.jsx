import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import './Style.css';
import apiRequest from "./api.js";
import { useAuth } from "./context/authContext.jsx";

function Vault() {

  const { accessToken, setAccessToken, logout } = useAuth();

  let uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let lowercase = "abcdefghijklmnopqrstuvwxyz";
  let numbers = "0123456789";
  let symbols = "!@#$%^&*()";

  const [isUppercase, checkisUppercase] = useState(false);
  const [isLowercase, checkisLowercase] = useState(false);
  const [isNumbers, checkisNumbers] = useState(false);
  const [isSymbols, checkisSymbols] = useState(false);
  const [revealedId, setRevealedId] = useState(null);

  const [password, setPassword] = useState([]);

  const [label, setLabel] = useState('');
  const [entryPassword, setEntryPassword] = useState('');
  const [currentpassword, setCurrentPassword] = useState('');
  const [passwordLength, setPasswordLength] = useState(10);

  const navigate = useNavigate();

  let arr = new Uint32Array(1);

  const generatePassword = (data) => {
    window.crypto.getRandomValues(arr);
    let num = arr[0];
    return data[num % data.length];
  };

  const generate = () => {
    let pw = "";

    if (!isLowercase && !isNumbers && !isSymbols && !isUppercase) {
      console.log('Please select atleast one checkbox!!');
      return;
    }

    while (pw.length < passwordLength) {
      if (isUppercase && (pw.length < passwordLength)) {
        pw += generatePassword(uppercase);
      }

      if (isLowercase && (pw.length < passwordLength)) {
        pw += generatePassword(lowercase);
      }

      if (isNumbers && (pw.length < passwordLength)) {
        pw += generatePassword(numbers);
      }

      if (isSymbols && (pw.length < passwordLength)) {
        pw += generatePassword(symbols);
      }
    }

    return setCurrentPassword(pw);
  };



  const getEntries = async () => {

    try {

      const response = await apiRequest(
        "/api/vault",
        {},
        accessToken,
        setAccessToken
      );

      if (!response) {
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      setPassword(data);

    }
    catch (error) {
      console.log(error);
    }
  };


  useEffect(() => {
    getEntries();
  }, []);


  const saveEntry = async () => {

    if (!label) {
      console.log("Type label");
      return;
    }

    try {

      const response = await apiRequest(
        "/api/vault",
        {
          method: "POST",

          body: JSON.stringify({
            label: label,
            password: entryPassword
          })
        },
        accessToken,
        setAccessToken
      );

      if (!response) {
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      setLabel('');
      setEntryPassword('');

      getEntries();

    }
    catch (error) {
      console.log(error);
    }
  };


  const deleteEntry = async (id) => {

    try {

      const response = await apiRequest(
        `/api/vault/${id}`,
        {
          method: "DELETE"
        },
        accessToken,
        setAccessToken
      );

      if (!response) {
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      setPassword(
        password.filter(item => item._id !== id)
      );

    }
    catch (error) {
      console.log(error);
    }
  };


  const shareEntry = async (id) => {

    try {

      const response = await apiRequest(
        `/api/vault/${id}/share`,
        {
          method: "POST"
        },
        accessToken,
        setAccessToken
      );

      if (!response) {
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      await navigator.clipboard.writeText(data.shareUrl);

      alert("Share link copied");

    }
    catch (error) {
      console.log(error);
    }
  };


  return (
    <>
      <div className="navbar">

        <div className="brand">
          🛡️ PasswordGenerator
        </div>

        <button className="options" onClick={() => navigate("/")}>
          Vault
        </button>

        <button className="options" onClick={() => navigate("/Login")}>
          Login
        </button>

        <button className="options" onClick={() => navigate("/Signup")}>
          Signup
        </button>

        <button
          className="options"
          onClick={async () => {
            await fetch("http://localhost:5000/api/auth/logout", {
              method: "POST",
              credentials: "include"
            });

            logout();
            navigate("/login");
          }}
        >
          Logout
        </button>

      </div>


      <div className="vault">

        <p>Vault</p>

        <div
          className="checkbox-group"
          style={{ display: "flex", flexDirection: "column", gap: "8px" }}
        >

          <label>
            Password Length

            <input
              type="number"
              value={passwordLength}
              onChange={(e) => setPasswordLength(Number(e.target.value))}
            />

          </label>


          <label>

            <input
              type="checkbox"
              checked={isUppercase}
              onChange={(e) => checkisUppercase(e.target.checked)}
            />

            Uppercase (A-Z)

          </label>


          <label>

            <input
              type="checkbox"
              checked={isLowercase}
              onChange={(e) => checkisLowercase(e.target.checked)}
            />

            Lowercase (a-z)

          </label>


          <label>

            <input
              type="checkbox"
              checked={isNumbers}
              onChange={(e) => checkisNumbers(e.target.checked)}
            />

            Numbers (0-9)

          </label>


          <label>

            <input
              type="checkbox"
              checked={isSymbols}
              onChange={(e) => checkisSymbols(e.target.checked)}
            />

            Symbols (!@#$...)

          </label>

        </div>


        <button
          className="generate"
          onClick={generate}
          style={{ marginTop: "12px" }}
        >
          Generate
        </button>


        <div className="output">
          {currentpassword || "No password generated yet"}
        </div>


        <button
          className="copy"
          onClick={() => {
            navigator.clipboard.writeText(currentpassword);
          }}
        >
          Copy
        </button>


        <div className="save-entry">

          <p>Save Password</p>

          <label>Label</label>

          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Gmail"
          />


          <label>Password</label>

          <input
            type="text"
            value={entryPassword}
            onChange={(e) => setEntryPassword(e.target.value)}
            placeholder="Enter password"
          />


          <button
            className="use-generated"
            onClick={() => setEntryPassword(currentpassword)}
          >
            Use generated password
          </button>


          <button
            className="save-entry-button"
            onClick={() => saveEntry()}
          >
            Save Entry
          </button>

        </div>


        {/* Saved Passwords */}

        <div className="saved-passwords">

          <p>Saved Passwords</p>


          {password.length === 0 ? (

            <p>No saved passwords yet</p>

          ) : (

            password.map(entry => {

              return (

                <div key={entry._id}>

                  <p>{entry.label}</p>

                  <p>
                    {entry._id === revealedId
                      ? entry.password
                      : "•".repeat(entry.password.length)}
                  </p>


                  <button
                    onClick={() =>
                      setRevealedId(
                        entry._id === revealedId
                          ? null
                          : entry._id
                      )
                    }
                  >

                    {entry._id === revealedId
                      ? "Hide"
                      : "Reveal"}

                  </button>


                  <button
                    onClick={() =>
                      deleteEntry(entry._id)
                    }
                  >
                    Delete
                  </button>


                  <button
                    onClick={() =>
                      shareEntry(entry._id)
                    }
                  >
                    Share
                  </button>

                </div>

              );

            })

          )}

        </div>

      </div>
    </>
  );
}

export default Vault;


