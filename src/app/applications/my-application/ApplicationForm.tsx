"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import {
  saveApplicationAction,
  type ApplicationActionState,
} from "./actions";
import {
  GENDER_OPTIONS,
  HOW_HEARD_OPTIONS,
  type Rushee,
} from "@/lib/supabase/types";

const inputClass =
  "w-full rounded-md bg-[#1f1f22] border border-[#333] px-3 py-2 text-white focus:outline-none focus:border-[#fecb33]";
const labelClass = "block text-sm mb-1 text-[#e4e4e4]";

export default function ApplicationForm({
  rushee,
  photoUrl,
}: {
  rushee: Rushee | null;
  photoUrl: string | null;
}) {
  const [preview, setPreview] = useState<string | null>(photoUrl);

  // Controlled required fields (drive the submit-button gating).
  const [fullName, setFullName] = useState(rushee?.full_name ?? "");
  const [sjsuEmail, setSjsuEmail] = useState(rushee?.sjsu_email ?? "");
  const [gradSemester, setGradSemester] = useState(rushee?.grad_semester ?? "");
  const [studentId, setStudentId] = useState(rushee?.student_id ?? "");
  const [phone, setPhone] = useState(rushee?.phone ?? "");
  const [howHeard, setHowHeard] = useState(rushee?.how_heard ?? "");

  const emailOk = /^[^\s@]+@sjsu\.edu$/i.test(sjsuEmail.trim());
  const isValid =
    fullName.trim().length > 0 &&
    emailOk &&
    gradSemester.trim().length > 0 &&
    studentId.trim().length > 0 &&
    phone.trim().length > 0 &&
    howHeard.trim().length > 0;

  const [state, formAction, pending] = useActionState<
    ApplicationActionState,
    FormData
  >(saveApplicationAction, undefined);

  return (
    <form action={formAction} className="space-y-5 max-w-xl">
      {/* Photo */}
      <div className="flex items-center gap-4">
        <div className="w-24 h-24 rounded-lg overflow-hidden bg-[#1f1f22] border border-[#333] shrink-0 relative">
          {preview ? (
            <Image
              src={preview}
              alt="Rushee photo preview"
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#52525b] text-xs">
              No photo
            </div>
          )}
        </div>
        <div>
          <label htmlFor="photo" className={labelClass}>
            Photo
          </label>
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : photoUrl);
            }}
            className="block w-full text-sm text-[#a1a1aa] file:mr-3 file:rounded-full file:border-0 file:bg-[#fecb33] file:px-3 file:py-1.5 file:text-[#141416] file:font-medium"
          />
          <p className="mt-1 text-xs text-[#71717a]">JPEG, PNG, or WebP. Max 5 MB.</p>
        </div>
      </div>

      {/* Full name */}
      <div>
        <label htmlFor="full_name" className={labelClass}>
          Full name <span className="text-[#fecb33]">*</span>
        </label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* SJSU email */}
      <div>
        <label htmlFor="sjsu_email" className={labelClass}>
          SJSU email <span className="text-[#fecb33]">*</span>
        </label>
        <input
          id="sjsu_email"
          name="sjsu_email"
          type="email"
          required
          value={sjsuEmail}
          onChange={(e) => setSjsuEmail(e.target.value)}
          placeholder="you@sjsu.edu"
          className={inputClass}
        />
        {sjsuEmail.length > 0 && !emailOk && (
          <p className="mt-1 text-xs text-red-400">
            Must be a valid @sjsu.edu email.
          </p>
        )}
      </div>

      {/* Student ID + Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="student_id" className={labelClass}>
            Student ID <span className="text-[#fecb33]">*</span>
          </label>
          <input
            id="student_id"
            name="student_id"
            type="text"
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="e.g. 012345678"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone number <span className="text-[#fecb33]">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(408) 555-0123"
            className={inputClass}
          />
        </div>
      </div>

      {/* Year + Grad semester */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="year" className={labelClass}>
            Year <span className="text-[#fecb33]">*</span>
          </label>
          <input
            id="year"
            name="year"
            type="text"
            required
            defaultValue={rushee?.year ?? ""}
            placeholder="e.g. Sophomore"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="grad_semester" className={labelClass}>
            Graduation semester <span className="text-[#fecb33]">*</span>
          </label>
          <input
            id="grad_semester"
            name="grad_semester"
            type="text"
            required
            value={gradSemester}
            onChange={(e) => setGradSemester(e.target.value)}
            placeholder="e.g. Spring 2027"
            className={inputClass}
          />
        </div>
      </div>

      {/* Major + Minor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="major" className={labelClass}>
            Major <span className="text-[#fecb33]">*</span>
          </label>
          <input
            id="major"
            name="major"
            type="text"
            required
            defaultValue={rushee?.major ?? ""}
            placeholder="e.g. Computer Engineering"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="minor" className={labelClass}>
            Minor <span className="text-[#71717a]">(optional)</span>
          </label>
          <input
            id="minor"
            name="minor"
            type="text"
            defaultValue={rushee?.minor ?? ""}
            placeholder="e.g. Mathematics"
            className={inputClass}
          />
        </div>
      </div>

      {/* Gender + How heard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="gender" className={labelClass}>
            Gender <span className="text-[#71717a]">(optional)</span>
          </label>
          <select
            id="gender"
            name="gender"
            defaultValue={rushee?.gender ?? ""}
            className={inputClass}
          >
            <option value="">Select…</option>
            {GENDER_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="how_heard" className={labelClass}>
            How did you hear about us? <span className="text-[#fecb33]">*</span>
          </label>
          <select
            id="how_heard"
            name="how_heard"
            required
            value={howHeard}
            onChange={(e) => setHowHeard(e.target.value)}
            className={inputClass}
          >
            <option value="">Select…</option>
            {HOW_HEARD_OPTIONS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
      </div>

      {state && !state.ok && (
        <p className="text-sm text-red-400" role="alert">
          {state.error}
        </p>
      )}
      {state && state.ok && (
        <p className="text-sm text-green-400" role="status">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !isValid}
        className="rounded-full bg-[#fecb33] text-[#141416] font-semibold px-6 py-2.5 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:opacity-40"
      >
        {pending ? "Saving…" : rushee ? "Update application" : "Submit application"}
      </button>
    </form>
  );
}
