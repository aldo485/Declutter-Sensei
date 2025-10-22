import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const renderContent = () => {
    // Split by newlines to process line by line for lists
    const lines = content.split('\n');
    const elements = lines.map((line, index) => {
      // Bold text: **text**
      line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

      // Unordered list items: * item or - item
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const itemContent = line.trim().substring(2);
        return (
          <li
            key={index}
            className="ml-5"
            dangerouslySetInnerHTML={{ __html: itemContent }}
          />
        );
      }
      
      return <p key={index} className="mb-2 last:mb-0" dangerouslySetInnerHTML={{ __html: line }} />;
    });

    // Group list items into <ul>
    // FIX: Replace JSX.Element with React.ReactElement to resolve namespace issue.
    const groupedElements: React.ReactElement[] = [];
    // FIX: Replace JSX.Element with React.ReactElement to resolve namespace issue.
    let currentList: React.ReactElement[] = [];

    elements.forEach((el, index) => {
      if (el.type === 'li') {
        currentList.push(el);
      } else {
        if (currentList.length > 0) {
          groupedElements.push(<ul key={`ul-${index}`} className="list-disc pl-5 mb-2">{currentList}</ul>);
          currentList = [];
        }
        groupedElements.push(el);
      }
    });

    if (currentList.length > 0) {
      groupedElements.push(<ul key="ul-end" className="list-disc pl-5 mb-2">{currentList}</ul>);
    }

    return groupedElements;
  };

  return <div className="prose prose-slate max-w-none">{renderContent()}</div>;
};

export default MarkdownRenderer;