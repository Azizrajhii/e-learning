import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  House,
  BookOpen,
  Puzzle,
  MessagesSquare,
  CalendarDays,
  GraduationCap,
  Settings,
} from "lucide-react";
import "./SideBar.css";

import logo from "./../images/LS.png";

const NAV_ITEMS = [
  { to: "/SkillShareHub/", icon: House, label: "sidebar.home", end: true },
  { to: "/SkillShareHub/Formations", icon: BookOpen, label: "sidebar.formation" },
  { to: "/SkillShareHub/puzzle", icon: Puzzle, label: "sidebar.puzzle" },
  { to: "/SkillShareHub/FAQ", icon: MessagesSquare, label: "sidebar.qa" },
  { to: "/SkillShareHub/Calendar", icon: CalendarDays, label: "sidebar.calendar" },
  { to: "/SkillShareHub/ProfSpace", icon: GraduationCap, label: "sidebar.trainer" },
];

const SideBarLink = ({ to, icon: Icon, label, end }) => {
  const { t } = useTranslation();

  return (
    <li className="ss-nav-item">
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) => `ss-nav-link ${isActive ? "active" : ""}`}
      >
        <span className="ss-nav-icon">
          <Icon size={22} strokeWidth={2} />
        </span>
        <span className="ss-nav-text">{t(label)}</span>
      </NavLink>
    </li>
  );
};

const SideBar = () => {
  const { i18n } = useTranslation();

  // Récupération de la langue au démarrage
  useEffect(() => {
    const savedLangCode = localStorage.getItem("app-language-code") || "en";
    i18n.changeLanguage(savedLangCode);
  }, [i18n]);

  return (
    <aside className="ss-sidebar">
      <div className="ss-logo">
        <img src={logo} alt="SkillShare Hub" />
        <div className="ss-logo-name">
          <span className="ss-logo-title">SkillShare</span>
          <span className="ss-logo-subtitle">LEARNING HUB</span>
        </div>
      </div>

      <ul className="ss-nav">
        {NAV_ITEMS.map((item) => (
          <SideBarLink key={item.to} {...item} />
        ))}
      </ul>

      <ul className="ss-nav ss-nav-bottom">
        <SideBarLink to="/SkillShareHub/Settings" icon={Settings} label="sidebar.settings" />
      </ul>
    </aside>
  );
};

export default SideBar;
