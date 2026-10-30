let currentSalaryId = null;

window.addEventListener("DOMContentLoaded", () => {
  console.log("Dashboard Lönekonsult är igång!");

  fetch("/api/salaries")
    .then((response) => response.json())
    .then((data) => {
      const tableBody = document.getElementById("salary-table-body");

      tableBody.innerHTML = "";

      data.forEach((salary, i) => {
        const row = document.createElement("tr");

        const rowBg = i % 2 === 0 ? "bg-slate-50" : "bg-slate-100/50";
        row.className = `border-b border-slate-200/60 text-sm hover:bg-slate-200/40 transition-colors ${rowBg}`;

        let statusClass = "bg-gray-100 text-gray-800"; // Fallback om okänd status
    
        switch(salary.status) {
            case "Inkommet":
                statusClass = "bg-blue-100 text-blue-800";
                break;
            case "Påbörjat": // <-- NY STATUS
                statusClass = "bg-purple-100 text-purple-800"; 
                break;    
            case "Granskas":
                statusClass = "bg-amber-100 text-amber-800";
                break;
            case "Klart":
                statusClass = "bg-green-100 text-green-800";
                break;
        }

        row.innerHTML = `
                <td class="py-2 px-4">${salary.name}</td>
                <td class="py-2 px-4">${salary.id}</td>
                <td class="py-2 px-4">${salary.type}</td>
                <td class="py-2 px-4">${salary.amount}</td>
                <td class="py-2 px-4">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClass}">
                      ${salary.status}
                  </span>
                </td>
              `;

        const actionsTd = document.createElement("td");
        actionsTd.className = "py-2 px-4 text-right";

        const actionContainer = document.createElement("div");
        actionContainer.className = "flex justify-end items-center gap-3";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "text-gray-900 hover:text-green-700 transition-colors p-1 rounded hover:bg-red-50";
        editBtn.innerHTML = getEditIcon();
        editBtn.addEventListener("click", () => {
          editRow(salary.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "text-gray-900 hover:text-red-700 transition-colors p-1 rounded hover:bg-red-50";
        deleteBtn.innerHTML = getDeleteIcon();
        deleteBtn.addEventListener("click", () => {
          deleteRow(salary.id);
        });

        actionContainer.appendChild(editBtn);
        actionContainer.appendChild(deleteBtn);
        actionsTd.appendChild(actionContainer);
        row.appendChild(actionsTd);

        tableBody.appendChild(row);
      });
    })
    .catch((error) => {
      console.error("Kunde inte hämta data:", error);
    });
});

function deleteRow(employeeNo) {
  if (confirm("Är du helt säker på att du vill ta bort detta löneunderlag?")) {

    fetch(`/api/salaries/${employeeNo}`, {
      method: "DELETE"
    })
    .then((response) => {
      if(response.ok) {
        window.location.reload();
    } else {
      alert("Något gick fel när underlaget skulle tas bort.");
    }
    })
    .catch((error) => console.error("Fel vid radering:", error));
  }
}

function editRow(employeeNo) {
  console.log("Hämtar detaljer för anställd nr:", employeeNo);

  fetch(`/api/salaries`)
    .then((response) => response.json())
    .then((allSalaries) => {
      
      const currentEmployee = allSalaries.find(salary => salary.id === Number(employeeNo));

      if (currentEmployee) {
        currentSalaryId = currentEmployee.id;
        document.getElementById("modal-employee-name").innerText = currentEmployee.name;
        document.getElementById("modal-employee-no").innerText = currentEmployee.id;
        document.getElementById("modal-type").innerText = currentEmployee.type;

        if (currentEmployee.type === "Sjuklön" || currentEmployee.type === "Föräldrapenning") {
        document.getElementById("modal-amount").innerText = currentEmployee.amount.toFixed(2).replace(".", ",") + " timmar";
      } else {
        document.getElementById("modal-amount").innerText = currentEmployee.amount + " kr";
      }

        document.getElementById("modal-period").innerText = "2026-11";
        document.getElementById("modal-created").innerText = "Inkommet datum";

        document.getElementById("modal-status").value = currentEmployee.status;
        document.getElementById("modal-comment").value = currentEmployee.comment || "";

        document.getElementById("edit-modal").classList.remove("hidden");
      }
    })
    .catch((error) => console.error("Kunde inte hämta detaljer:", error));
}

function closeModal() {
  document.getElementById("edit-modal").classList.add("hidden");
}

const salaryForm =document.getElementById("salary-form");

if (salaryForm) {
  salaryForm.addEventListener("submit", (event) => {
    event.preventDefault(); 

    const name = document.getElementById("input-name").value;
    const amount = Number(document.getElementById("input-amount").value);
    let currency = document.getElementById("input-currency").value;
    const empId = document.getElementById("input-emp-id").value;
    const type = document.getElementById("input-type").value;
    const comment = document.getElementById("input-comment").value;

    if (type === "Sjuklön" || type === "Föräldrapenning") {
      currency = "TIM";
    }

        // 2. Paketera ihop det till ett snyggt objekt
    const newSalaryData = {
        name: name,
        type: type,
        amount: `${amount} ${currency}`, // Slår ihop t.ex. "6" och "SEK" till "6 SEK"
        status: "Inkommet",
        comment: comment
    };

        fetch("/api/salaries", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newSalaryData)
        })
        .then(response => {
        if (response.status === 201) {
            return response.json();
        }
        throw new Error("Kunde inte spara");
    })
    .then(data => {
        console.log("Servern tog emot och sparade datan!", data);
        
        salaryForm.reset();

        const tableBody = document.getElementById("salary-table-body");
        if (tableBody) {
            const row = document.createElement("tr");
            const currentRowsCount = tableBody.children.length;
            const rowBg = currentRowsCount % 2 === 0 ? "bg-slate-50" : "bg-slate-100/50";
            row.className = `border-b border-slate-200/60 text-sm hover:bg-slate-200/40 transition-colors ${rowBg}`;

            row.innerHTML = `
                <td class="py-2 px-4">${data.name}</td>
                <td class="py-2 px-4 text-gray-500">${data.id}</td>
                <td class="py-2 px-4 text-gray-500">${data.type}</td>
                <td class="py-2 px-4">${data.amount}</td>
                <td class="py-2 px-4">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      ${data.status}
                  </span>
                </td>
            `;

            const actionsTd = document.createElement("td");
            actionsTd.className = "py-2 px-4 text-right";

            const actionContainer = document.createElement("div");
            actionContainer.className = "flex justify-end items-center gap-3";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "text-gray-900 hover:text-green-700 transition-colors p-1 rounded hover:bg-red-50";
            editBtn.innerHTML = getEditIcon();
            editBtn.addEventListener("click", () => {
              editRow(data.id);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "text-gray-900 hover:text-red-700 transition-colors p-1 rounded hover:bg-red-50";
            deleteBtn.innerHTML = getDeleteIcon();
            deleteBtn.addEventListener("click", () => {
              deleteRow(data.id);
            });

            actionContainer.appendChild(editBtn);
            actionContainer.appendChild(deleteBtn);
            actionsTd.appendChild(actionContainer);
            row.appendChild(actionsTd);

            tableBody.appendChild(row);
        }
    })
    .catch(error => {
        console.error("Något gick fel vid inskickningen:", error);
    });
  });
}

// Funktion som returnerar SVG-koden för pennan (Redigera)
function getEditIcon() {
    return `
    <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
    </svg>`;
}

// Funktion som returnerar SVG-koden för soptunnan (Ta bort)
function getDeleteIcon() {
    return `
    <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
      <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>`;
}

function saveModalChanges() {
  const employeeNo = document.getElementById("modal-employee-no").innerText;

  const updatedStatus = document.getElementById("modal-status").value;
  const updatedComment = document.getElementById("modal-comment").value;

  const updatedData = {
    status: updatedStatus, 
    comment: updatedComment
  };

  fetch(`/api/salaries/${currentSalaryId}`, {
    method: "PUT", // Vi berättar för servern att vi vill UPPDATERA
    headers: {
      "Content-Type": "application/json" // Vi berättar att vi pratar JSON-språket
    },
    body: JSON.stringify(updatedData) // Vi gör om paketet till text så det kan flyga över internet
  })
  .then((response) => {
    if (response.ok) {
      // 5. Om allt gick bra, stäng rutan och ladda om sidan så att tabellen uppdateras!
      closeModal();
      window.location.reload();
    } else {
      alert("Något gick fel när ändringarna skulle sparas.");
    }
  })
  .catch((error) => console.error("Fel vid sparande:", error));

}

// Koppla Avbryt-knappen i modalen så den lyssnar efter klick
const cancelModalBtn = document.getElementById("cancel-modal-btn");
if (cancelModalBtn) {
    cancelModalBtn.addEventListener("click", () => {
        closeModal();
    });
}

// Koppla Spara-knappen i modalen så den lyssnar efter klick
const saveModalBtn = document.getElementById("save-modal-btn");
if (saveModalBtn) {
    saveModalBtn.addEventListener("click", () => {
        saveModalChanges();
    });
}

const amountInput = document.getElementById("input-amount");
const amountWarning = document.getElementById("amount-warning");

if (amountInput && amountWarning) {
  amountInput.addEventListener("keydown", (event) => {
    if (event.key === "-") {
      event.preventDefault();

      amountWarning.classList.remove("hidden");

      setTimeout(() => {
        amountWarning.classList.add("hidden");
      }, 3000);
    }
  });
}