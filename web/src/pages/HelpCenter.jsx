
import { useState } from "react";
import {
  Search,
  Package,
  ShoppingCart,
  Truck,
  Wallet,
  FileBarChart,
  Settings,
  HelpCircle,
  Mail,
  ChevronDown,
  ChevronUp,
  MessageCircle,
} from "lucide-react";

const helpTopics = [
  {
    title: "How do I add a new product?",
    category: "Inventory",
    icon: Package,
    answer:
      "Open Inventory from the sidebar. Complete the product form with product name, price, quantity and other details. Click Add Product to save the product.",
  },
  {
    title: "How can I manage warehouses?",
    category: "Warehouses",
    icon: Package,
    answer:
      "Open Warehouses from the sidebar. You can add warehouse information, view existing warehouses, edit details and delete records.",
  },
  {
    title: "How do I create a customer order?",
    category: "Orders",
    icon: ShoppingCart,
    answer:
      "Open Orders, enter the customer details, select a product and quantity, choose an order date and status, then click Add Order.",
  },
  {
    title: "How can I track shipments?",
    category: "Shipments",
    icon: Truck,
    answer:
      "Open Shipments or Tracking from the sidebar to view shipment information, delivery status and tracking details.",
  },
  {
    title: "How do I manage finance records?",
    category: "Finance",
    icon: Wallet,
    answer:
      "Open Finance to manage income and expense records. Your finance summary displays total income, expenses and profit.",
  },
  {
    title: "How can I export reports?",
    category: "Reports",
    icon: FileBarChart,
    answer:
      "Open Reports. Select a date range to generate a date-wise report. Use Export Excel to download CSV data or Export PDF to open the print dialog and save a PDF.",
  },
  {
    title: "How do I change application settings?",
    category: "Settings",
    icon: Settings,
    answer:
      "Open Settings from the sidebar to view and manage the available application preferences.",
  },
];

const guides = [
  {
    title: "Inventory Management",
    description: "Learn to manage products, stock and product details.",
    icon: Package,
    category: "Inventory",
  },
  {
    title: "Orders Management",
    description: "Learn to create, update and manage customer orders.",
    icon: ShoppingCart,
    category: "Orders",
  },
  {
    title: "Shipment Tracking",
    description: "Understand shipment records and delivery statuses.",
    icon: Truck,
    category: "Shipments",
  },
  {
    title: "Finance Management",
    description: "Understand income, expenses and profit summaries.",
    icon: Wallet,
    category: "Finance",
  },
];

export default function HelpCenter() {
  const [search, setSearch] = useState("");
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const filteredTopics = helpTopics.filter((item) =>
    `${item.title} ${item.category} ${item.answer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !subject.trim() || !description.trim()) {
      setMessage("Please complete all support form fields.");
      return;
    }

    const supportMessage = [
      "PSA inventery Support Request",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Subject: ${subject}`,
      "",
      description,
    ].join("\n");

    const mailto = `mailto:?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(supportMessage)}`;

    window.location.href = mailto;
    setMessage("Your email application has been opened with your support request.");
  };

  return (
    <div className="module-page inventory-page">

      {/* PAGE TOOLBAR */}

      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Help Center</strong>
          </div>
          <h2>Help Center</h2>
          <p>Find answers and learn how to use your system.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            Help & Support
          </span>
        </div>
      </div>

      {/* PAGE HEADING */}

      <div className="inventory-heading">
        <div>
          <h2>How can we help you?</h2>
          <p>
            Search help topics, explore guides and find answers.
          </p>
        </div>
      </div>

      {/* SEARCH */}

      <div className="inventory-card">
        <div className="inventory-field">
          <div className="help-search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search help topics..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setActiveFAQ(null);
              }}
            />
          </div>
        </div>
      </div>

      {/* GUIDES */}

      <div className="inventory-card products-card">
        <div className="products-header">
          <div>
            <h3>Getting Started Guides</h3>
            <p>Learn about the main modules of your system.</p>
          </div>
          <span className="inventory-count">
            {guides.length} Guides
          </span>
        </div>

        <div className="help-guide-grid">
          {guides.map((guide) => {
            const Icon = guide.icon;

            return (
              <div className="help-guide-card" key={guide.title}>
                <div className="help-guide-icon">
                  <Icon size={25} />
                </div>

                <h3>{guide.title}</h3>
                <p>{guide.description}</p>

                <span className="help-guide-category">
                  {guide.category}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ */}

      <div className="inventory-card products-card">
        <div className="products-header">
          <div>
            <h3>Frequently Asked Questions</h3>
            <p>Common questions about PSA inventery.</p>
          </div>
          <HelpCircle size={25} />
        </div>

        <div className="help-faq-list">
          {filteredTopics.length === 0 ? (
            <div className="inventory-empty">
              No help topics found.
            </div>
          ) : (
            filteredTopics.map((item) => {
              const Icon = item.icon;
              const isOpen = activeFAQ === item.title;

              return (
                <div className="help-faq-item" key={item.title}>
                  <button
                    type="button"
                    className="help-faq-question"
                    onClick={() =>
                      setActiveFAQ(isOpen ? null : item.title)
                    }
                  >
                    <span className="help-faq-title">
                      <Icon size={19} />
                      <span>
                        <strong>{item.title}</strong>
                        <small>{item.category}</small>
                      </span>
                    </span>

                    {isOpen ? (
                      <ChevronUp size={20} />
                    ) : (
                      <ChevronDown size={20} />
                    )}
                  </button>

                  {isOpen && (
                    <div className="help-faq-answer">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* SUPPORT FORM */}

      <div className="inventory-card products-card">
        <div className="products-header">
          <div>
            <h3>Contact Support</h3>
            <p>Prepare a support request using the form below.</p>
          </div>

          <MessageCircle size={25} />
        </div>

        {message && (
          <div className="inventory-message">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="inventory-form-grid">

            <div className="inventory-field">
              <input
                type="text"
                placeholder="Your Name *"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="email"
                placeholder="Your Email *"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                placeholder="Subject *"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
              />
            </div>

            <div className="inventory-field">
              <textarea
                placeholder="Describe your question or problem *"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                required
                rows="4"
              />
            </div>

          </div>

          <div className="inventory-form-buttons">
            <button
              type="submit"
              className="inventory-add-button"
            >
              <Mail size={16} />
              Prepare Support Email
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .help-search-box {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 5px 12px;
          border: 1px solid var(--border-color, #ddd);
          border-radius: 8px;
        }

        .help-search-box input {
          flex: 1;
          border: none;
          outline: none;
          padding: 12px 4px;
          background: transparent;
          color: inherit;
          width: 100%;
        }

        .help-guide-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 16px;
        }

        .help-guide-card {
          border: 1px solid var(--border-color, #e5e7eb);
          border-radius: 10px;
          padding: 20px;
        }

        .help-guide-icon {
          width: 46px;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: rgba(34, 197, 94, 0.10);
          margin-bottom: 14px;
        }

        .help-guide-card h3 {
          margin: 0 0 8px;
        }

        .help-guide-card p {
          font-size: 13px;
          line-height: 1.6;
          opacity: 0.75;
        }

        .help-guide-category {
          font-size: 12px;
          font-weight: 600;
        }

        .help-faq-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .help-faq-item {
          border: 1px solid var(--border-color, #e5e7eb);
          border-radius: 9px;
          overflow: hidden;
        }

        .help-faq-question {
          display: flex;
          width: 100%;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 15px;
          background: transparent;
          border: none;
          color: inherit;
          cursor: pointer;
          text-align: left;
        }

        .help-faq-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .help-faq-title span {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .help-faq-title small {
          opacity: 0.65;
        }

        .help-faq-answer {
          padding: 15px 48px;
          line-height: 1.7;
          font-size: 14px;
          border-top: 1px solid var(--border-color, #e5e7eb);
        }

        .help-guide-card,
        .help-faq-item {
          transition: transform 0.2s ease;
        }

        .help-guide-card:hover {
          transform: translateY(-3px);
        }

        @media(max-width: 600px) {
          .help-faq-answer {
            padding: 14px;
          }
        }
      `}</style>

    </div>
  );
}
