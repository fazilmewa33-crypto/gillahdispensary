import React, { useState } from "react";
import { createClient } from '@supabase/supabase-js';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Stethoscope, Lock, BarChart2 } from "lucide-react";

// Supabase config using environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export default function GillahDispensaryApp() {
  const [role, setRole] = useState("guest");
  const [language, setLanguage] = useState("en");
  const [appointments, setAppointments] = useState([]);
  const [nhifNumber, setNhifNumber] = useState("");
  const [isSecure, setIsSecure] = useState(false);

  const t = {
    en: { title: "Gillah Dispensary", book: "Book Appointment", selectDoctor: "Select Doctor", secureSystem: "SECURE SYSTEM", nhif: "NHIF Number", reports: "Reports" },
    sw: { title: "Zahanati ya Gillah", book: "Weka Miadi", selectDoctor: "Chagua Daktari", secureSystem: "MFUMO SALAMA", nhif: "Namba ya NHIF", reports: "Ripoti" },
  }[language];

  const doctors = [
    { id: 1, name: "Dr. Amina Suleiman" },
    { id: 2, name: "Dr. John Mwita" },
    { id: 3, name: "Dr. Neema Kweka" },
  ];

  const addAppointment = async (e) => {
    e.preventDefault();
    const form = e.target;
    const newAppointment = { name: form.name.value, phone: form.phone.value, doctor: form.doctor.value, date: form.date.value, nhif: nhifNumber, status: "Pending" };

    setAppointments([...appointments, newAppointment]);
    form.reset();
    setNhifNumber("");

    // Auto upload to Supabase
    const { data, error } = await supabase.from('appointments').insert([newAppointment]);
    if (error) console.error('Upload failed:', error);
    else console.log('Uploaded:', data);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-gradient-to-r from-blue-700 to-teal-600 text-white p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Stethoscope className="w-8 h-8" />
            <h1 className="text-2xl font-bold">{t.title}</h1>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setLanguage(language === 'en' ? 'sw' : 'en')}>{language === 'en' ? 'SW' : 'EN'}</Button>
            <Button size="sm" onClick={() => setRole('admin')}>Admin</Button>
            <Button size="sm" onClick={() => setRole('doctor')}>Doctor</Button>
            <Button size="sm" onClick={() => setRole('patient')}>Patient</Button>
            <Button size="sm" variant={isSecure ? 'default' : 'outline'} onClick={() => setIsSecure(!isSecure)}><Lock className="w-4 h-4 mr-1" />{t.secureSystem}</Button>
            <Button size="sm" variant="outline" onClick={() => alert(JSON.stringify(appointments, null, 2))}><BarChart2 className="w-4 h-4 mr-1" />{t.reports}</Button>
          </div>
        </div>
      </header>

      <section className="max-w-xl mx-auto bg-white p-6 rounded-2xl shadow mt-6">
        <h3 className="text-xl font-semibold mb-4">{t.book}</h3>
        <form onSubmit={addAppointment} className="space-y-3">
          <Input name="name" placeholder="Patient Name" required />
          <Input name="phone" placeholder="Phone Number" required />
          <Input placeholder={t.nhif} value={nhifNumber} onChange={(e) => setNhifNumber(e.target.value)} />
          <Select name="doctor" required>
            <SelectTrigger><SelectValue placeholder={t.selectDoctor} /></SelectTrigger>
            <SelectContent>{doctors.map(d => <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
          <Input type="date" name="date" required />
          <Button type="submit" className="w-full">Submit</Button>
        </form>
      </section>
    </div>
  );
}
