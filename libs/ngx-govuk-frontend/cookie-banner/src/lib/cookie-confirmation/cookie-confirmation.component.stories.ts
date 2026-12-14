import {
  argsToTemplate,
  type Meta,
  type StoryFn,
  type StoryObj,
} from '@storybook/angular';
import { GovUKCookieConfirmationComponent } from './cookie-confirmation.component';

const meta: Meta<GovUKCookieConfirmationComponent> = {
  component: GovUKCookieConfirmationComponent,
  title: 'Cookies/GovUKCookieConfirmationComponent',
  argTypes: {
    choice: {
      options: ['accepted', 'rejected'],
      control: { type: 'radio' },
    },
  },
};
export default meta;
type Story = StoryObj<GovUKCookieConfirmationComponent>;

const Template: StoryFn<GovUKCookieConfirmationComponent> = (args) => ({
  props: { ...args },
  template: `<ngx-govuk-cookie-confirmation ${argsToTemplate(args)} />`,
});

export const Primary: Story = {
  render: Template,
  args: {
    appName: 'Test Application',
    choice: 'accepted',
  },
};

export const Rejected: Story = {
  render: Template,
  args: {
    appName: 'Test Application',
    choice: 'rejected',
  },
};
