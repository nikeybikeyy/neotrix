import { useEffect, useId } from 'react';

import { useEmbedding } from '@/components/embed-provider';
import { projectHooks } from '@/hooks/project-hooks';
import { CustomProperty as CustomPropertyType } from '@neotrix/pieces-framework';
const CUSTOM_PROPERTY_CONTAINER_ID = 'custom-property-container';

type CustomPropertyParams = {
  value: unknown;
  onChange: (value: unknown) => void;
  code: string;
  disabled: boolean;
  property: CustomPropertyType<boolean>;
};

import { evaluateExpression } from './evaluate-ast';
const CustomProperty = ({
  value,
  onChange,
  code,
  disabled,
  property,
}: CustomPropertyParams) => {
  const { project } = projectHooks.useCurrentProject();
  const { embedState } = useEmbedding();
  const id = useId();
  const containerId = CUSTOM_PROPERTY_CONTAINER_ID + '-' + id;
  useEffect(() => {
    try {
      const params = {
        containerId,
        value,
        onChange,
        isEmbedded: embedState.isEmbedded,
        projectId: project.id,
        disabled,
        property,
      };
      // Execute the declarative AST string, returning any cleanup logic if supported
      const cleanUpFunction = evaluateExpression(code, { params });
      if (cleanUpFunction && typeof cleanUpFunction === 'function') {
        return cleanUpFunction as () => void;
      }
    } catch (error) {
      console.error('Error executing custom code:', error);
    }
  }, []);
  return <div id={containerId}></div>;
};

CustomProperty.displayName = 'CustomProperty';
export default CustomProperty;
