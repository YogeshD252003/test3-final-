"use client";

import React, { useState } from "react";
import { auth, db } from "@/lib/firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";

export default function CreateTeacherPage() {
  const [teacher, setTeacher] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    department: "",
    subject: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setTeacher({ ...teacher, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        teacher.email.trim(),
        teacher.password.trim()
      );

      const uid = userCredential.user.uid;

      await setDoc(doc(db, "teachers", uid), {
        uid,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        department: teacher.department,
        subject: teacher.subject,
        role: "teacher",
        createdAt: new Date(),
      });

      alert("✅ Teacher created & stored successfully!");

      setTeacher({
        name: "",
        email: "",
        phone: "",
        password: "",
        department: "",
        subject: "",
      });
    } catch (error) {
      console.error("Firebase Error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center">Create Teacher</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>Name</Label><Input name="name" value={teacher.name} onChange={handleChange} /></div>
          <div><Label>Email</Label><Input name="email" value={teacher.email} onChange={handleChange} /></div>
          <div><Label>Phone</Label><Input name="phone" value={teacher.phone} onChange={handleChange} /></div>
          <div><Label>Department</Label><Input name="department" value={teacher.department} onChange={handleChange} /></div>
          <div><Label>Subject</Label><Input name="subject" value={teacher.subject} onChange={handleChange} /></div>

          <div>
            <Label>Password</Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                name="password"
                value={teacher.password}
                onChange={handleChange}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2">
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating..." : "Create Teacher"}
          </Button>

          <Link href="/TeacherDashboard">
            <Button variant="outline" className="w-full mt-2">Back to Dashboard</Button>
          </Link>
        </form>
      </div>
    </div>
  );
}
