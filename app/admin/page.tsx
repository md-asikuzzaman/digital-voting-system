"use client";

import { useState } from "react";
import axios from "axios";

export default function AdminPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function createElection(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await axios.post("/api/elections", {
        title,
        description,
        startDate,
        endDate,
      });
      if (res.status === 201) {
        alert("Election created");
      }
    } catch (err: any) {
      alert(err?.response?.data?.error || "Failed");
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <form onSubmit={createElection} className="space-y-3 max-w-lg">
        <input
          className="w-full p-2 border"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="w-full p-2 border"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          className="w-full p-2 border"
          type="datetime-local"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <input
          className="w-full p-2 border"
          type="datetime-local"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <button className="px-4 py-2 bg-green-600 text-white rounded">
          Create Election
        </button>
      </form>
    </div>
  );
}
