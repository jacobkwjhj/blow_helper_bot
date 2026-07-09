require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Events,
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, async (c) => {
  console.log(`✅ Logged in as ${c.user.tag}`);

  const command = new SlashCommandBuilder()
    .setName("helperpanel")
    .setDescription("Post the Blox Fruits service panel");

  await client.application.commands.set([command]);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "helperpanel") {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("request_help")
          .setLabel("🎫 Request Help")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("become_helper")
          .setLabel("🎫 Become a Helper")
          .setStyle(ButtonStyle.Success)
      );

      await interaction.reply({
        content:
`# 🎫 Blox Fruits Service Center

Need help or want to help others?

Click a button below.`,
        components: [row],
      });
    }
  }

  if (interaction.isButton()) {
    if (interaction.customId === "request_help") {
      const channel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: process.env.TICKET_CATEGORY_ID,
        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: [PermissionFlagsBits.ViewChannel],
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
            ],
          },
        ],
      });

      const closeRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("close_ticket")
          .setLabel("❌ Close Ticket")
          .setStyle(ButtonStyle.Danger)
      );

      await channel.send({
        content: `🎫 Ticket created for <@${interaction.user.id}>.\nTell us what you need help with.`,
        components: [closeRow],
      });

      await interaction.reply({
        content: `🎫 Your ticket was created: ${channel}`,
        ephemeral: true,
      });
    }

    if (interaction.customId === "become_helper") {
      const helpersChannel = await client.channels.fetch(
        process.env.HELPERS_CHANNEL_ID
      );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`pick_helper_${interaction.user.id}`)
          .setLabel("🎫 Request This Helper")
          .setStyle(ButtonStyle.Primary)
      );

      await helpersChannel.send({
        content:
`# 🟢 Helper Available

Helper: <@${interaction.user.id}>

This helper is available for Blox Fruits services.`,
        components: [row],
      });

      await interaction.reply({
        content: "🎫 You were posted as an available helper.",
        ephemeral: true,
      });
    }

    if (interaction.customId.startsWith("pick_helper_")) {
      const helperId = interaction.customId.replace("pick_helper_", "");

      const channel = await interaction.guild.channels.create({
        name: `help-${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: process.env.TICKET_CATEGORY_ID,
        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: [PermissionFlagsBits.ViewChannel],
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
            ],
          },
          {
            id: helperId,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
            ],
          },
        ],
      });

      const closeRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("close_ticket")
          .setLabel("❌ Close Ticket")
          .setStyle(ButtonStyle.Danger)
      );

      await channel.send({
        content: `🎫 Ticket created!\nUser: <@${interaction.user.id}>\nHelper: <@${helperId}>`,
        components: [closeRow],
      });

      await interaction.reply({
        content: `🎫 Ticket created: ${channel}`,
        ephemeral: true,
      });
    }

    if (interaction.customId === "close_ticket") {
      await interaction.reply("Closing ticket...");
      setTimeout(() => {
        interaction.channel.delete().catch(() => {});
      }, 1500);
    }
  }
});

client.login(process.env.TOKEN);