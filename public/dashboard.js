let currentSalaryId = null;

window.addEventListener("DOMContentLoaded", () => {
  console.log("Dashboard Lönekonsult är igång!");

document.querySelectorAll('[data-icon]').forEach(el => {
  const iconName = el.getAttribute('data-icon');
  const tailwindClasses = el.getAttribute('data-class');

  el.outerHTML = getIcon(iconName, tailwindClasses);
});

let allSalaries = [];

  fetch("/api/salaries")
    .then((response) => response.json())
    .then((data) => {

      allSalaries = data;
      renderTable(allSalaries);
      window.filterSalaries = filterSalaries;
    });

  fetch("/api/types")
  .then((response) => response.json())
  .then((types) => {
    const typeSelect = document.getElementById("input-type");
    const filterTypeSelect = document.getElementById("filter-type");

    types.forEach((type) => {
      if (typeSelect) {
        const option = document.createElement("option");
        option.value = type.name;
        option.textContent = type.name;
        typeSelect.appendChild(option);
      }  

      if (filterTypeSelect) {
        const filterOption = document.createElement("option");
        filterOption.value = type.name;
        filterOption.textContent = type.name;
        filterTypeSelect.appendChild(filterOption);
      }
    });
  })
  .catch((error) => console.error("Fel vid hämtning av lönetyper:", error));


    function  renderTable(salariesToRender) {
    const tableBody = document.getElementById("salary-table-body");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    salariesToRender.forEach((salary, i) => {
      const row = document.createElement("tr");

      const rowBg = i % 2 === 0 ? "bg-slate-50" : "bg-slate-100/50";
      row.className = `border-b border-slate-200/60 text-sm hover:bg-slate-200/40 transition-colors ${rowBg}`;
      row.classList.add("cursor-pointer");
      row.addEventListener("click", () => {
        editRow(salary.id);
      });

      let statusClass = "bg-gray-100 text-gray-800"; // Fallback om okänd status
  
      switch(salary.status) {
          case "Inkommet":
              statusClass = "bg-blue-100 text-blue-800";
              break;
          case "Påbörjat":
              statusClass = "bg-purple-100 text-purple-800"; 
              break;    
          case "Granskas":
              statusClass = "bg-amber-100 text-amber-800";
              break;
          case "Klart":
              statusClass = "bg-green-100 text-green-800";
              break;
      }

        // OBS: amount kommer som en sträng ("8 TIM") från API:et. 
        // Vi måste rensa bort texten innan vi kör toFixed för att koden inte ska krascha!
        const cleanAmount = String(salary.amount).replace(/[^0-9.]/g, "");
        const numericValue = Number(cleanAmount);

        let formattedAmount = "";
        if (String(salary.amount).includes("TIM")) {
          formattedAmount = numericValue.toFixed(2).replace(".", ",") + " TIM";
        } else {
          formattedAmount = numericValue + " SEK";
        }

        row.innerHTML = `
                <td class="py-2 px-4">${salary.name}</td>
                <td class="py-2 px-4">${salary.id}</td>
                <td class="py-2 px-4">${salary.type}</td>
                <td class="py-2 px-4">${formattedAmount}</td>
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
        editBtn.innerHTML = getIcon("edit", "w-5 h-5");
        editBtn.addEventListener("click", () => {
          editRow(salary.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "text-gray-900 hover:text-red-700 transition-colors p-1 rounded hover:bg-red-50";
        deleteBtn.innerHTML = getIcon("trash", "w-5 h-5");
        deleteBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          deleteRow(salary.id);
        });

        actionContainer.appendChild(editBtn);
        actionContainer.appendChild(deleteBtn);
        actionsTd.appendChild(actionContainer);
        row.appendChild(actionsTd);

        tableBody.appendChild(row);
      });
    }

function deleteRow(employeeNo) {
  if (confirm("Är du helt säker på att du vill ta bort detta löneunderlag?")) {
    fetch(`/api/salaries/${employeeNo}`, {
      method: "DELETE"
    })
    .then((response) => {
      if(response.status === 204) {
        allSalaries = allSalaries.filter((salary) => salary.id !== employeeNo);
        renderTable(allSalaries);
    } else {
      alert("Något gick fel när underlaget skulle tas bort.");
    }
    })
    .catch((error) => {
      console.error("Fel vid radering:", error);
      alert("Kunde inte nå servern. Löneunderlaget togs inte bort.");
    });
  }
}

function editRow(employeeNo) {
  console.log("Hämtar detaljer för anställd nr:", employeeNo);

  fetch('/api/salaries')
    .then((response) => response.json())
    .then((allSalaries) => {
      const currentEmployee = allSalaries.find(salary => salary.id === Number(employeeNo));

      if (currentEmployee) {
        currentSalaryId = currentEmployee.id;
        document.getElementById("modal-employee-name").innerText = currentEmployee.name;
        document.getElementById("modal-employee-no").innerText = currentEmployee.id;
        document.getElementById("modal-type").innerText = currentEmployee.type;

        const cleanAmount = String(currentEmployee.amount).replace(/[^0-9.]/g, "");
        if (String(currentEmployee.amount).includes("TIM")) {
          document.getElementById("modal-amount").innerText = Number(cleanAmount).toFixed(2).replace(".", ",") + " tim";
        } else {
          document.getElementById("modal-amount").innerText = Number(cleanAmount) + " SEK";
        }

        document.getElementById("modal-period").innerText = "2026-11";
        document.getElementById("modal-created").innerText = new Date().toLocaleDateString("sv-SE");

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

const closeModalX = document.getElementById("close-modal-x");

if (closeModalX) closeModalX.addEventListener("click", closeModal);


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

    // --- BEGRÄNSNING ENBART FÖR TIMMAR ---
if (currency === "TIM") {
    const rawAmountText = document.getElementById("input-amount").value;
    
    // 1. Kontrollera max totalt antal timmar (t.ex. max 168 timmar)
    if (amount > 168) {
        alert("Du kan inte mata in mer än 168 timmar.");
        return; // Avbryter sparningen
    }

    // 2. Kontrollera antal siffror före och efter decimalen (max 2 heltal, max 2 decimaler)
    // Vi delar upp texten vid punkt eller kommatecken
    const parts = rawAmountText.replace(",", ".").split(".");
    const heltal = parts[0];
    const decimaler = parts[1] || "";

    if (heltal.length > 3) {
        alert("Timmar kan maximalt ha 2 siffror före decimalen (max 99).");
        return; // Avbryter sparningen
    }

    if (decimaler.length > 2) {
        alert("Timmar kan maximalt ha 2 decimaler (t.ex. 4,50).");
        return; // Avbryter sparningen
    }
  }

          // 2. Paketera ihop det till ett snyggt objekt
    const newSalaryData = {
        name: name,
        type: type,
        amount: `${amount} ${currency}`, 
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

        allSalaries.push(data);
        renderTable(allSalaries);
    })
    .catch(error => {
        console.error("Något gick fel vid inskickningen:", error);
    });
  });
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

const nameInput = document.getElementById('input-name');
if (nameInput) {
  nameInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^A-Za-zåäöÅÄÖ\s\-]/g, '');
  })
}

// Hämtar det EXAKTA nästa numret från backend när användaren skrivit klart namnet
if (nameInput) {
  nameInput.addEventListener('blur', () => {
    if (nameInput.value.trim() !== "") {
      fetch("/api/salaries/next-id")
        .then(response => response.json())
        .then(data => {
          const empIdInput = document.getElementById('input-emp-id');
          if (empIdInput) {
            // Nu sätter vi det exakta numret som databasen har räknat ut!
            empIdInput.value = data.nextId;
          }
        })
        .catch(err => console.error("Kunde inte hämta nästa ID från servern:", err));
    }
  });
}

// Funktion som sköter sökningen och filtreringen
function filterSalaries() {
  
  const searchInput = document.getElementById("filter-search");
  const typeSelect = document.getElementById("filter-type");
  const statusSelect = document.getElementById("filter-status");

  // Hämta värdena och gör om till små bokstäver så att sökningen inte är petig med stora/små
  const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const selectedType = typeSelect ? typeSelect.value : "";
  const selectedStatus = statusSelect ? statusSelect.value : "";

  // Filtrera den sparade listan
  const filteredList = allSalaries.filter(salary => {
    // 1. Kolla sökord (matchar namn eller anställnings-id?)
    const nameMatch = salary.name ? salary.name.toLowerCase().includes(searchTerm) : false;
    const idMatch = salary.id ? salary.id.toString().includes(searchTerm) : false;
    const matchesSearch = searchTerm === "" || nameMatch || idMatch;

    // 2. Kolla lönetyp (eller visa alla om rullistan är tom)
    const matchesType = selectedType === "" || salary.type === selectedType;

    // 3. Kolla status (eller visa alla om rullistan är tom)
    const matchesStatus = selectedStatus === "" || salary.status === selectedStatus;

    // Ta bara med raden om den klarar alla tre kontrollerna!
    return matchesSearch && matchesType && matchesStatus;
  });

  // Skicka den rensade listan till din utritningsfunktion
  renderTable(filteredList);
}
})