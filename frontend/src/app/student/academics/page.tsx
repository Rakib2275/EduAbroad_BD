'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, Upload, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AcademicLevel } from '@/types';

interface LocalRecord {
  id: string;
  level: AcademicLevel;
  institutionName: string;
  gpaOrCgpa: number;
  scale: number;
  passingYear: number;
}

export default function StudentAcademicsPage() {
  const [records, setRecords] = useState<LocalRecord[]>([
    {
      id: 'rec-1',
      level: 'SSC',
      institutionName: 'Notre Dame College / Dhaka Board',
      gpaOrCgpa: 5.0,
      scale: 5.0,
      passingYear: 2018,
    },
    {
      id: 'rec-2',
      level: 'HSC',
      institutionName: 'Notre Dame College, Dhaka',
      gpaOrCgpa: 5.0,
      scale: 5.0,
      passingYear: 2020,
    },
    {
      id: 'rec-3',
      level: 'BSC',
      institutionName: 'BRAC University (Computer Science)',
      gpaOrCgpa: 3.45,
      scale: 4.0,
      passingYear: 2024,
    },
  ]);

  const [level, setLevel] = useState<AcademicLevel>('BSC');
  const [institution, setInstitution] = useState('');
  const [gpa, setGpa] = useState('');
  const [scale, setScale] = useState('4.0');
  const [year, setYear] = useState('2025');

  const [docs, setDocs] = useState([
    { id: 'd1', title: 'BSc Official Transcript.pdf', type: 'TRANSCRIPT' },
    { id: 'd2', title: 'Passport Bio Page.pdf', type: 'PASSPORT' },
  ]);

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    setRecords((prev) => [
      ...prev,
      {
        id: `rec-${Date.now()}`,
        level,
        institutionName: institution,
        gpaOrCgpa: Number(gpa),
        scale: Number(scale),
        passingYear: Number(year),
      },
    ]);
    setInstitution('');
    setGpa('');
    toast.success('Academic record added!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E3A5F]">
          Academic Records &amp; Documents
        </h1>
        <p className="text-sm text-slate-500">
          Manage your SSC, HSC, BSc, and MSc results and upload transcripts or passport
          scans securely.
        </p>
      </div>

      {/* Academic Records List */}
      <div className="grid gap-4 md:grid-cols-3">
        {records.map((rec) => (
          <Card key={rec.id}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[#EBF3FA] px-2.5 py-0.5 text-xs font-bold text-[#1E3A5F]">
                  {rec.level}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRecords((r) => r.filter((x) => x.id !== rec.id));
                    toast.success('Academic record removed');
                  }}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-3 font-semibold text-slate-900">
                {rec.institutionName}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Score: <strong>{rec.gpaOrCgpa}</strong> / {rec.scale}
              </p>
              <p className="text-xs text-slate-400">Passing Year: {rec.passingYear}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Academic Record */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Academic Record</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddRecord} className="grid gap-4 sm:grid-cols-5">
            <div>
              <Label>Level</Label>
              <Select
                value={level}
                onChange={(e) => setLevel(e.target.value as AcademicLevel)}
              >
                <option value="SSC">SSC</option>
                <option value="HSC">HSC</option>
                <option value="BSC">BSc</option>
                <option value="MSC">MSc</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Institution / Board</Label>
              <Input
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g., Dhaka University"
              />
            </div>
            <div>
              <Label>GPA / CGPA</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                placeholder="3.50"
              />
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Label>Scale</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={scale}
                  onChange={(e) => setScale(e.target.value)}
                />
              </div>
              <Button type="submit" size="md">
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Document Uploads */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Uploaded Documents (Cloudinary)</CardTitle>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1E3A5F] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#162d4a]">
            <Upload className="h-3.5 w-3.5" />
            Upload Document
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setDocs((d) => [
                  ...d,
                  { id: `d-${Date.now()}`, title: file.name, type: 'OTHER' },
                ]);
                toast.success(`${file.name} uploaded!`);
              }}
            />
          </label>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <FileText className="h-4 w-4 text-[#2E75B6]" />
                <div>
                  <p className="font-medium text-slate-900">{doc.title}</p>
                  <p className="text-xs text-slate-400">{doc.type}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDocs((d) => d.filter((x) => x.id !== doc.id));
                  toast.success('Document deleted');
                }}
                className="text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
