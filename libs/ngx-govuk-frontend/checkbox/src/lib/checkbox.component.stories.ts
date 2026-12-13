import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  argsToTemplate,
  moduleMetadata,
  type Meta,
  type StoryFn,
  type StoryObj,
} from '@storybook/angular';
import { GovUKCheckboxComponent } from './checkbox.component';

const meta: Meta<GovUKCheckboxComponent> = {
  component: GovUKCheckboxComponent,
  title: 'Forms/GovUKCheckboxComponent',
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule],
    }),
  ],
};

export default meta;
type Story = StoryObj<GovUKCheckboxComponent>;

const Template: StoryFn<GovUKCheckboxComponent> = (args) => ({
  props: { ...args, form: new FormGroup({ input: new FormControl(false) }) },
  template: `<form [formGroup]="form">
      <div class="govuk-checkboxes" data-module="govuk-checkboxes">
        <ngx-govuk-checkbox
          formControlName="input"
          ${argsToTemplate(args)}
        ></ngx-govuk-checkbox>
      </div>
    </form>`,
});

export const Primary: Story = {
  render: Template,
  args: {
    inputId: 'checkbox1',
    label: 'Sample',
  },
};

/**
 * Checkboxes side by side in one `govuk-checkboxes` set, which the
 * stylesheet spaces 10px apart.
 */
export const InASet: Story = {
  render: () => ({
    props: {
      form: new FormGroup({
        health: new FormControl(false),
        education: new FormControl(false),
        environment: new FormControl(false),
      }),
    },
    template: `<form [formGroup]="form">
      <div class="govuk-checkboxes" data-module="govuk-checkboxes">
        <ngx-govuk-checkbox inputId="health" label="Health" formControlName="health" />
        <ngx-govuk-checkbox inputId="education" label="Education" formControlName="education" />
        <ngx-govuk-checkbox inputId="environment" label="Environment" formControlName="environment" />
      </div>
    </form>`,
  }),
};
