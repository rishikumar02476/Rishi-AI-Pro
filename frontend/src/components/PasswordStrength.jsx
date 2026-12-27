import { Check, Circle } from "lucide-react";

import "../styles/PasswordStrength.css";

function PasswordStrength({ password }) {
  const rules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const score = rules.filter((rule) => rule.valid).length;

  const strengthLabels = [
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ];

  const colors = [
    "#ef4444",
    "#ef4444",
    "#f59e0b",
    "#3b82f6",
    "#10b981",
  ];

  if (!password) return null;

  return (
    <div className="password-strength">

      <div className="strength-heading">

        <span>Password strength</span>

        <strong style={{ color: colors[score] }}>
          {strengthLabels[score]}
        </strong>

      </div>

      <div className="strength-bars">

        {[1, 2, 3, 4].map((number) => (
          <div
            key={number}
            className="strength-bar"
            style={{
              background:
                number <= score
                  ? colors[score]
                  : "#e2e8f0",
            }}
          />
        ))}

      </div>

      <div className="password-rules">

        {rules.map((rule) => (
          <div
            key={rule.label}
            className={`password-rule ${
              rule.valid ? "valid" : ""
            }`}
          >

            {rule.valid ? (
              <Check size={14} />
            ) : (
              <Circle size={10} />
            )}

            <span>{rule.label}</span>

          </div>
        ))}

      </div>

    </div>
  );
}

export default PasswordStrength;