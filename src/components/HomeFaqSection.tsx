import { Link } from 'react-router-dom'
import './HomeFaqSection.css'

const FAQS = [
  {
    question: 'What is Designers Room?',
    answer:
      'Designers Room is a design engineering platform by Anvik Labs. It brings designers and developers together to build design systems, create reusable UI components, and connect design workflows with frontend development.',
  },
  {
    question: 'What is a design engineering platform?',
    answer:
      'A design engineering platform helps teams connect design decisions with implementation. Designers Room supports that workflow by combining design system building, reusable UI components, and code-oriented outputs such as React and Tailwind CSS in one workspace.',
  },
  {
    question: 'What is a design system builder?',
    answer:
      'A design system builder is a tool for creating and managing the visual foundations of a product, such as color systems and reusable interface patterns. In Designers Room, you can build palettes, organize design decisions, and keep them ready for product work.',
  },
  {
    question: 'How do designers and developers collaborate in Designers Room?',
    answer:
      'Designers Room gives designers and developers a shared place to work from the same design system decisions. Designers can define visual systems and components, while developers can use the connected outputs to implement interfaces with React and Tailwind CSS.',
  },
  {
    question: 'Can you generate React components from a design system?',
    answer:
      'Designers Room is built to connect design systems with frontend development, including workflows for reusable UI components and React and Tailwind CSS code generation. The goal is to help teams move from design decisions to production-ready implementation more consistently.',
  },
  {
    question: 'What is the difference between a design system and a component library?',
    answer:
      'A design system is the broader set of reusable decisions and guidance behind a product interface, such as colors, tokens, and component rules. A component library is the collection of reusable UI components built from those decisions. Designers Room supports both sides of that workflow.',
  },
] as const

export function HomeFaqSection() {
  return (
    <section className="home-faq" aria-labelledby="home-faq-title">
      <div className="home-faq__inner">
        <p className="home-faq__eyebrow">Frequently asked questions</p>
        <h2 className="home-faq__title" id="home-faq-title">Frequently Asked Questions</h2>
        <p className="home-faq__lede">
          Answers to common questions about Designers Room, design systems, and design-to-development workflows.
        </p>
        <div className="home-faq__list">
          {FAQS.map((item) => (
            <details className="home-faq__item" key={item.question}>
              <summary className="home-faq__question">{item.question}</summary>
              <p className="home-faq__answer">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="home-faq__note">
          Want to see the workspace? <Link to="/craftroom" className="max-sm:inline-flex max-sm:min-h-11 max-sm:items-center">Explore the design workspace</Link>.
        </p>
      </div>
    </section>
  )
}
