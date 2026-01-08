"use client";

import React, { useState } from "react";
import { auth, db } from "@/lib/firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, UserPlus } from "lucide-react";
import Link from "next/link";

const allDepartments = [
  "CSE","ECE","ME","CE","EEE","IT","ISE","AIML","ET",
  "AI & DS","Cybersecurity","Biotechnology","Automobile",
  "Aerospace","Biomedical","Mechatronics","Chemical"
];

export default function CreateStudentPage() {
  const [formData, setFormData] = useState({
    name: "",
    usn: "",
    email: "",
    password: "",
    department: "",
    semester: "",
    section: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // 1️⃣ Create student in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.password.trim()
      );

      const uid = userCredential.user.uid;

      // 2️⃣ Store student profile in Firestore (NO PASSWORD)
      await setDoc(doc(db, "students", uid), {
        uid,
        name: formData.name,
        usn: formData.usn,
        email: formData.email,
        department: formData.department,
        semester: formData.semester,
        section: formData.section,
        phone: formData.phone,
        role: "student",
        createdAt: serverTimestamp(),
      });

      setMessage("✅ Student created successfully!");

      setFormData({
        name: "",
        usn: "",
        email: "",
        password: "",
        department: "",
        semester: "",
        section: "",
        phone: "",
      });
    } catch (err) {
      console.error("Firebase Error:", err.code, err.message);

      if (err.code === "auth/email-already-in-use") {
        setMessage("❌ This email is already registered.");
      } else {
        setMessage("❌ Failed to create student: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-6 bg-slate-50">
      <div className="max-w-4xl mx-auto mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Create Student</h1>
          <p className="text-gray-600">Register a new student account</p>
        </div>
        <Link href="/Teacher-dashboard">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
        </Link>
      </div>

      <Card className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl font-bold">
            <UserPlus className="w-6 h-6 text-blue-600" />
            Student Registration
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
            <div>
              <Label>Full Name</Label>
              <Input name="name" value={formData.name} onChange={handleChange} required />
            </div>

            <div>
              <Label>USN</Label>
              <Input name="usn" value={formData.usn} onChange={handleChange} required />
            </div>

            <div>
              <Label>Email</Label>
              <Input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>

            <div>
              <Label>Password</Label>
              <Input type="password" name="password" value={formData.password} onChange={handleChange} required />
            </div>

            <div>
              <Label>Department</Label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                className="w-full border rounded-md px-3 py-2"
              >
                <option value="">Select Department</option>
                {allDepartments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>Semester</Label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                required
                className="w-full border rounded-md px-3 py-2"
              >
                <option value="">Select Semester</option>
                {[1,2,3,4,5,6,7,8].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>Section</Label>
              <Input name="section" value={formData.section} onChange={handleChange} required />
            </div>

            <div>
              <Label>Phone</Label>
              <Input name="phone" value={formData.phone} onChange={handleChange} required />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-4">
                {loading ? "Creating..." : "Create Student"}
              </Button>
            </div>
          </form>

          {message && (
            <p className="mt-4 text-center font-medium">
              {message}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
