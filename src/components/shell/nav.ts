import { BarChart3, Bell, Building2, CalendarDays, CalendarRange, ClipboardCheck, CreditCard, FileText, FlaskConical, FolderHeart, Headset, LayoutDashboard, MessageSquare, MessagesSquare, Pill, Receipt, Settings, Shield, Smartphone, Stethoscope, Users, Video, type LucideIcon } from "lucide-react";
import type { L3, Role } from "@/services/types";

export interface NavItem { href: string; label: L3; icon: LucideIcon; badge?: "messages" | "notices" | "rx" | "tickets" | "policies" }
export interface NavGroup { title: L3; items: NavItem[] }
const i = (href: string, icon: LucideIcon, uz: string, ru: string, en: string, badge?: NavItem["badge"]): NavItem => ({ href, icon, label: [uz, ru, en], badge });

export const NAV: Record<Role, NavGroup[]> = {
  patient: [
    { title: ["Davolanish", "Лечение", "Care"], items: [
      i("/dashboard", LayoutDashboard, "Bosh sahifa", "Главная", "Dashboard"),
      i("/appointments", CalendarDays, "Qabullar", "Приемы", "Appointments"),
      i("/doctors", Stethoscope, "Shifokorlar", "Врачи", "Doctors"),
      i("/records", FolderHeart, "Tibbiy tarix", "Медкарта", "Medical records"),
      i("/labs", FlaskConical, "Tahlillar", "Анализы", "Lab results"),
      i("/prescriptions", Pill, "Retseptlar", "Рецепты", "Prescriptions"),
      i("/messages", MessageSquare, "Xabarlar", "Сообщения", "Messages", "messages"),
      i("/billing", CreditCard, "To‘lovlar", "Оплата", "Billing"),
      i("/insurance", Shield, "Sug‘urta", "Страховка", "Insurance"),
      i("/family", Users, "Oila a’zolari", "Семья", "Family members"),
      i("/documents", FileText, "Hujjatlar", "Документы", "Documents"),
      i("/notifications", Bell, "Bildirishnomalar", "Уведомления", "Notifications", "notices"),
    ] },
    { title: ["Xizmatlar", "Сервисы", "Services"], items: [
      i("/video", Video, "Video qabul", "Видеоприем", "Video visit"),
      i("/check-in", ClipboardCheck, "Raqamli check-in", "Онлайн-анкета", "Digital check-in"),
      i("/settings", Settings, "Sozlamalar", "Настройки", "Settings"),
    ] },
  ],
  doctor: [{ title: ["Shifokor", "Врач", "Doctor"], items: [
    i("/doctor", LayoutDashboard, "Bugun", "Сегодня", "Today"),
    i("/doctor/patients", Users, "Bemorlarim", "Мои пациенты", "My patients"),
    i("/doctor/messages", MessageSquare, "Xabarlar", "Сообщения", "Messages", "messages"),
    i("/doctor/schedule", CalendarRange, "Jadval", "Расписание", "Schedule"),
    i("/doctor/labs", FlaskConical, "Tahlillar", "Анализы", "Lab results"),
    i("/doctor/requests", Pill, "Retsept so‘rovlari", "Запросы рецептов", "Rx requests", "rx"),
  ] }],
  admin: [
    { title: ["Boshqaruv", "Управление", "Management"], items: [
      i("/admin", BarChart3, "Statistika", "Статистика", "Overview"),
      i("/admin/appointments", CalendarDays, "Qabullar", "Приемы", "Appointments"),
      i("/admin/patients", Users, "Bemorlar", "Пациенты", "Patients"),
      i("/admin/doctors", Stethoscope, "Shifokorlar", "Врачи", "Doctors"),
      i("/admin/services", Building2, "Bo‘limlar va narxlar", "Отделения и цены", "Departments & prices"),
      i("/admin/invoices", Receipt, "Hisoblar", "Счета", "Invoices"),
    ] },
    { title: ["Aloqa", "Связь", "Outreach"], items: [
      i("/admin/insurance", Shield, "Sug‘urta tekshiruvi", "Проверка полисов", "Policy checks", "policies"),
      i("/admin/sms", Smartphone, "SMS", "SMS", "SMS"),
      i("/admin/support", Headset, "Yordam so‘rovlari", "Обращения", "Support", "tickets"),
      i("/admin/settings", Settings, "Klinika sozlamalari", "Настройки клиники", "Clinic settings"),
    ] },
  ],
};
/** Telefon pastki menyusi */
export const TABS: Record<Role, NavItem[]> = {
  patient: [NAV.patient[0].items[0], i("#care", FolderHeart, "Davolanish", "Лечение", "Care"), i("/messages", MessagesSquare, "Xabarlar", "Чаты", "Inbox", "messages"), i("#me", Users, "Men", "Я", "Me")],
  doctor: [...NAV.doctor[0].items.slice(0, 3), i("#all", LayoutDashboard, "Menyu", "Меню", "Menu")],
  admin: [...NAV.admin[0].items.slice(0, 3), i("#all", LayoutDashboard, "Menyu", "Меню", "Menu")],
};
const ME = ["/billing", "/insurance", "/family", "/documents", "/notifications", "/settings"];
export const sheetItems = (role: Role, key: string) => {
  const all = NAV[role].flatMap((g) => g.items);
  if (role !== "patient") return all;
  return all.filter((x) => (key === "#me") === ME.includes(x.href) && !["/dashboard", "/messages"].includes(x.href));
};
