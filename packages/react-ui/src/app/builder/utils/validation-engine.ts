import {
  FlowActionType,
  FlowVersion,
  flowStructureUtil,
  Step,
  FlowTriggerType,
} from '@neotrix/shared';

export interface StepValidationError {
  stepName: string;
  message: string;
}

export const validationEngine = {
  validateStep: (step: Step): StepValidationError[] => {
    const errors: StepValidationError[] = [];

    // Basic required field check (this should be expanded based on piece metadata)
    if (step.type === FlowActionType.PIECE || step.type === FlowTriggerType.PIECE) {
       // Logic for checking required fields would go here, 
       // but for now we rely on the backend's 'valid' flag.
    }

    return errors;
  },

  validateFlow: (flowVersion: FlowVersion): StepValidationError[] => {
    const errors: StepValidationError[] = [];
    const allSteps = flowStructureUtil.getAllSteps(flowVersion.trigger);
    
    allSteps.forEach(step => {
      if (!step.valid) {
        errors.push({
          stepName: step.name,
          message: 'Incomplete configuration',
        });
      }
    });

    // Reachability check
    // In xyflow, we can assume all nodes in the graph are reachable if we build it correctly,
    // but here we check if a step is disconnected from the trigger.
    // (This is implicitly handled by the graph builder, but let's add a placeholder)

    return errors;
  }
};
