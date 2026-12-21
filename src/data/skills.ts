// Data skill & sertifikasi — tanpa persentase, tanpa data karangan.
// Field opsional (credentialId, issuedAt, verifyUrl) sengaja "" sampai
// data asli tersedia.

export interface SkillGroup {
  id: string;
  label: string;
  skills: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  scope: string;
  credentialId: string; // kosong sampai data asli ada
  issuedAt: string; // kosong sampai data asli ada
  verifyUrl: string; // kosong sampai data asli ada
}

export const certification: Certification = {
  title: "Cisco CCNA",
  issuer: "Cisco",
  scope: "IPv4/IPv6 subnetting, VLAN, trunking, & Cisco IOS CLI",
  credentialId: "",
  issuedAt: "",
  verifyUrl: "",
};

export const skillGroups: SkillGroup[] = [
  {
    id: "web-frontend",
    label: "Web & Frontend",
    skills: [
      "HTML",
      "CSS",
      "Tailwind CSS",
      "Bootstrap",
      "JavaScript",
      "React",
      "Vite",
      "Next.js",
      "Three.js",
    ],
  },
  {
    id: "backend-database",
    label: "Backend & Database",
    skills: ["PHP", "CodeIgniter 4", "MySQL", "MariaDB", "Supabase"],
  },
  {
    id: "programming-networking",
    label: "Programming & Networking",
    skills: ["Python", "Java", "Assembly", "Cisco IOS CLI", "Subnetting & VLAN"],
  },
  {
    id: "tools-workflow",
    label: "Tools & Workflow",
    skills: [
      "VS Code",
      "IntelliJ IDEA",
      "Git",
      "GitHub Desktop",
      "Laragon/XAMPP",
      "Vercel",
      "Netlify",
      "UML/Flowchart",
    ],
  },
];
