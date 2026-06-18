import React from "react";
import ReactFlow, { Controls, Background } from "reactflow";
import "reactflow/dist/style.css";
import "./DatabaseDiagram.scss";

const buildNode = (id, position, title, fields = [], borderColor = "rgba(59,130,246,0.45)") => ({
  id,
  position,
  data: {
    label: (
      <div className="database-node">
        <div className="database-node-title">{title}</div>
        {fields.length > 0 && (
          <div className="database-node-fields">
            {fields.map((field) => (
              <div key={field} className="database-node-field">
                {field}
              </div>
            ))}
          </div>
        )}
      </div>
    ),
  },
  style: {
    minWidth: 260,
    maxWidth: 320,
    borderRadius: 18,
    border: `1px solid ${borderColor}`,
    boxShadow: "0 22px 58px rgba(0,0,0,0.24)",
    background: "rgba(8,18,34,0.96)",
    color: "#e8f4ff",
    padding: "18px 20px",
    fontSize: 14,
    lineHeight: 1.5,
  },
});

const DatabaseSchemaDiagram = () => {
  const nodes = [
    buildNode(
      "user",
      { x: 40, y: -180 },
      "User",
      [
        "id: string",
        "name: string",
        "email: string",
        "password: string",
        "numero: string",
        "niveau: string (apprenant)",
        "specialite: string (formateur)",
        "notifications: list<Notification>",
        "faq_created: list<FAQ>",
        "comments: list<Commentaire>",
        "formations_inscrit: list<string>",
        "formations_created: list<Formation>",
        "quiz_resultats: list<QuizResultat>",
      ],
      "rgba(59,130,246,0.45)"
    ),
    buildNode(
      "formation",
      { x: 420, y: 40 },
      "Formation",
      [
        "id: string",
        "titre: string",
        "description: string",
        "categorie: string",
        "numplaces: integer",
        "fichiers: list<string>",
        "createdby: string",
        "inscrits: list<string>",
      ],
      "rgba(34,197,94,0.45)"
    ),
    buildNode(
      "lecon",
      { x: 780, y: 40 },
      "Leçon",
      [
        "id: string",
        "titre: string",
        "content: string",
        "videoUrl: list<string>",
        "pdfUrl: list<string>",
        "formationId: string",
      ],
      "rgba(249,115,22,0.45)"
    ),
    buildNode(
      "questionnaire",
      { x: 420, y: 340 },
      "Questionnaire",
      [
        "id: string",
        "formationid: string",
        "minimumscore: integer",
        "questions: list<Question>",
      ],
      "rgba(239,68,68,0.45)"
    ),
    buildNode(
      "question",
      { x: 780, y: 340 },
      "Question",
      [
        "id: string",
        "text: string",
        "options: list<string>",
        "reponse: string",
      ],
      "rgba(234,179,8,0.45)"
    ),
    buildNode(
      "quiz_resultat",
      { x: 40, y: 620 },
      "QuizResultat",
      [
        "id: string",
        "userid: string",
        "quizid: string",
        "score: integer",
        "passed: boolean",
      ],
      "rgba(168,85,247,0.45)"
    ),
    buildNode(
      "faq",
      { x: 420, y: -220 },
      "FAQ",
      [
        "id: string",
        "titre: string",
        "content: string",
        "authorid: string",
        "aime: integer",
        "je_n'aime_pas: integer",
        "comments: list<Commentaire>",
      ],
      "rgba(236,72,153,0.45)"
    ),
    buildNode(
      "commentaire",
      { x: 1060, y: -40 },
      "Commentaire",
      [
        "id: string",
        "content: string",
        "userIdAuthor: string",
        "userIdCommenter: string",
      ],
      "rgba(148,163,184,0.45)"
    ),
    buildNode(
      "notification",
      { x: -200, y: 100 },
      "Notification",
      [
        "id: string",
        "recipient: string",
        "sender: string",
        "message: string",
        "time: string",
        "unread: boolean",
      ],
      "rgba(129,140,248,0.45)"
    ),
  ];

  const edges = [
    { id: "user-formation", source: "user", target: "formation", label: "1..*" },
    { id: "formation-lecon", source: "formation", target: "lecon", label: "1..*" },
    { id: "formation-questionnaire", source: "formation", target: "questionnaire", label: "1..*" },
    { id: "questionnaire-question", source: "questionnaire", target: "question", label: "1..*" },
    { id: "user-quizresultat", source: "user", target: "quiz_resultat", label: "1..*" },
    { id: "faq-commentaire", source: "faq", target: "commentaire", label: "0..*" },
    { id: "user-faq", source: "user", target: "faq", label: "1..*" },
    { id: "user-notification", source: "user", target: "notification", label: "0..*" },
    { id: "user-commentaire", source: "user", target: "commentaire", label: "0..*" },
  ];

  return (
    <div className="database-diagram-shell">
      <div className="database-diagram-canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          fitViewOptions={{ padding: 0.14 }}
          attributionPosition="top-right"
          connectionLineStyle={{ stroke: "rgba(255,255,255,0.15)", strokeWidth: 2 }}
          edgeTypes={{}}
          nodesDraggable={false}
          nodesConnectable={false}
          panOnScroll
          zoomOnScroll
          minZoom={0.35}
          maxZoom={1.8}
        >
          <Background gap={20} size={1} color="rgba(255,255,255,0.08)" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
};

export default DatabaseSchemaDiagram;
