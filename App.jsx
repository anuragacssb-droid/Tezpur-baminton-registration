import React, { useState, useEffect } from "react";

export default function App() {
  const [form, setForm] = useState({
    name: "",
    dob: "",
    ageOnCutoff: "",
    eventCategory: "Open",
    doublesPartner: "",
    contact: "",
    email: "",
    idType: "Aadhaar",
    idNumber: "",
    notes: "",
  });

  const [registrations, setRegistrations] = useState(() => {
    try {
      const raw = localStorage.getItem("tezpur_regs");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("tezpur_regs", JSON.stringify(registrations));
  }, [registrations]);

  const cutoffDate = new Date("2025-11-30T00:00:00Z");

  function calcAgeOnCutoff(dobStr) {
    if (!dobStr) return "";
    const dob = new Date(dobStr);
    let age = cutoffDate.getUTCFullYear() - dob.getUTCFullYear();
    const m = cutoffDate.getUTCMonth() - dob.getUTCMonth();
    if (m < 0 || (m === 0 && cutoffDate.getUTCDate() < dob.getUTCDate())) {
      age--;
    }
    return String(age);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));

    if (name === "dob") {
      setForm((s) => ({ ...s, ageOnCutoff: calcAgeOnCutoff(value) }));
    }
  }

  function validate() {
    if (!form.name.trim()) return "Please enter participant name.";
    if (!form.dob) return "Please enter date of birth.";
    if (!form.contact || form.contact.length < 7)
      return "Please enter a valid contact number.";

    const age = Number(calcAgeOnCutoff(form.dob));

    if (form.eventCategory === "Doubles75" && age < 35)
      return "Minimum age 35 for Doubles75.";
    if (form.eventCategory === "Doubles85" && age < 40)
      return "Minimum age 40 for Doubles85.";

    return null;
  }

  function generateId() {
    const t = Date.now().toString(36);
    const r = Math.random().toString(36).slice(2, 7).toUpperCase();
    return `TZN-${t}-${r}`;
  }

  function escapeHtml(text) {
    return (text || "").replace(/[&<>"]/g, (c) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (err) return alert(err);

    const regId = generateId();

    const record = {
      id: regId,
      createdAt: new Date().toISOString(),
      ...form,
      foodCouponCode: `FC-${Math.random()
        .toString(36)
        .slice(2, 9)
        .toUpperCase()}`,
    };

    setRegistrations((r) => [record, ...r]);

    alert(`Registration successful! ID: ${regId}`);

    setForm({
      ...form,
      name: "",
      dob: "",
      ageOnCutoff: "",
      doublesPartner: "",
      idNumber: "",
      notes: "",
    });
  }

  function handleGenerateCoupon(reg) {
    const w = window.open("", "_blank", "width=600,height=500");
    if (!w) return alert("Enable popups to print coupon.");

    const html = `
      <html>
      <head>
        <meta charset="utf-8">
        <title>Food Coupon</title>
        <style>
          body{font-family:Arial;padding:20px;}
          .coupon{border:6px dashed #f59e0b;padding:20px;width:520px;}
          .title{font-size:20px;font-weight:700;color:#0c4a6e;}
          .code{font-size:22px;font-weight:800;color:#b91c1c;margin-top:10px;}
          .small{font-size:12px;color:#475569;margin-top:8px;}
        </style>
      </head>
      <body>
        <div class="coupon">
          <div class="title">Tezpur Open & Masters - Food Coupon</div>
          <div class="small">Organised by: Friends Badminton Group, Tezpur</div>
          <hr>
          <div><strong>Participant:</strong> ${escapeHtml(reg.name)}</div>
          <div><strong>Reg ID:</strong> ${reg.id}</div>
          <div><strong>Category:</strong> ${reg.eventCategory}</div>
          <div class="code">Coupon: ${reg.foodCouponCode}</div>
          <div class="small">Valid only on 30 Nov 2025 at the venue.</div>
        </div>

        <script>window.print();</script>
      </body>
      </html>
    `;

    w.document.write(html);
    w.document.close();
  }

  function exportCSV() {
    if (registrations.length === 0)
      return alert("No registrations yet.");

    const keys = [
      "id",
      "createdAt",
      "name",
      "dob",
      "ageOnCutoff",
      "eventCategory",
      "doublesPartner",
      "contact",
      "email",
      "idType",
      "idNumber",
      "foodCouponCode",
      "notes",
    ];

    const rows = [keys.join(",")];

    registrations.forEach((r) => {
      rows.push(
        keys
          .map((k) => `"${(r[k] || "").toString().replace(/"/g, '""')}"`)
          .join(",")
      );
    });

    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "tezpur_registrations.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ padding: "16px" }}>
      <h1 style={{ fontSize: "22px", fontWeight: "bold", color: "#4f46e5" }}>
        Tezpur Open & Masters – Registration
      </h1>

      <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} />

        <label style={{ marginTop: 8 }}>Date of Birth</label>
        <input type="date" name="dob" value={form.dob} onChange={handleChange} />
        <div style={{ fontSize: 12 }}>
          Age on 30.11.2025: <b>{calcAgeOnCutoff(form.dob)}</b>
        </div>

        <label style={{ marginTop: 8 }}>Event Category</label>
        <select
          name="eventCategory"
          value={form.eventCategory}
          onChange={handleChange}
        >
          <option value="Open">Open</option>
          <option value="Doubles75">Doubles 75+ (Min 35)</option>
          <option value="Doubles85">Doubles 85+ (Min 40)</option>
          <option value="Mixed">Mixed Doubles</option>
        </select>

        {(form.eventCategory === "Doubles75" ||
          form.eventCategory === "Doubles85" ||
          form.eventCategory === "Mixed") && (
          <>
            <label style={{ marginTop: 8 }}>Partner Name</label>
            <input
              name="doublesPartner"
              value={form.doublesPartner}
              onChange={handleChange}
            />
          </>
        )}

        <label style={{ marginTop: 8 }}>Contact</label>
        <input name="contact" value={form.contact} onChange={handleChange} />

        <label style={{ marginTop: 8 }}>Email</label>
        <input name="email" value={form.email} onChange={handleChange} />

        <label style={{ marginTop: 8 }}>ID Type</label>
        <select
          name="idType"
          value={form.idType}
          onChange={handleChange}
        >
          <option>Aadhaar</option>
          <option>Voter ID</option>
          <option>Passport</option>
        </select>

        <input
          name="idNumber"
          placeholder="ID Number"
          style={{ marginTop: 8 }}
          value={form.idNumber}
          onChange={handleChange}
        />

        <label style={{ marginTop: 8 }}>Notes</label>
        <textarea
          name="notes"
          rows="2"
          value={form.notes}
          onChange={handleChange}
        ></textarea>

        <button
          type="submit"
          style={{
            marginTop: 12,
            background: "#4f46e5",
            color: "white",
            padding: "10px",
            borderRadius: 6,
          }}
        >
          Register & Generate Coupon
        </button>
      </form>

      <hr style={{ margin: "20px 0" }} />

      <h2>Admin Panel</h2>

      <button
        onClick={exportCSV}
        style={{
          marginTop: 8,
          background: "#f59e0b",
          padding: "8px",
          borderRadius: 6,
        }}
      >
        Export CSV
      </button>

      <div style={{ marginTop: 20 }}>
        <h3>Registered Participants</h3>

        {registrations.length === 0 && <div>No registrations yet.</div>}

        {registrations.map((r) => (
          <div key={r.id} style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
            {r.name} — {r.eventCategory}  
            <button
              onClick={() => handleGenerateCoupon(r)}
              style={{
                marginLeft: 10,
                background: "#10b981",
                color: "white",
                padding: "4px 8px",
                borderRadius: 6,
              }}
            >
              Print Coupon
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
