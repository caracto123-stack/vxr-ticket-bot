const { 
    Client, 
    GatewayIntentBits, 
    ActionRowBuilder, 
    StringSelectMenuBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    EmbedBuilder, 
    PermissionsBitField, 
    ChannelType 
} = require('discord.js');
const express = require('express');

// === تشغيل سيرفر الويب أولاً لمنع توقف Render ===
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Bot is Alive!');
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// === إعدادات البوت ===
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const CONFIG = {
    PREFIX: "!",
    IMAGE_URL: "https://media.discordapp.net/attachments/1537913542290710610/1538819633065496636/Gemini_Generated_Image_ycvdarycvdarycvd.jfif?ex=6a8410f6&is=6a82bf76&hm=f8ed5bb1fd574ad0260f3048b3271f0140e11c987fb0ccadaade771409d93d0d&=&format=webp",
    CATEGORY_ID: "1538678437177204808", 
    STAFF_ROLE_ID: "1538678373222719560"
};

client.on('ready', () => {
    console.log(`جاهز للعمل: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.content.startsWith(CONFIG.PREFIX)) return;

    const args = message.content.slice(CONFIG.PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'setup-ticket') {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;

        const embed = new EmbedBuilder()
            .setTitle("VXR TICKET 📌")
            .setColor("#990000")
            .setImage(CONFIG.IMAGE_URL);

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('ticket_select')
            .setPlaceholder('إضغط هنا لفتح التذكرة')
            .addOptions([
                {
                    label: 'سكربتات',
                    description: 'طلب أو الاستفسار عن السكربتات',
                    value: 'scripts',
                    emoji: '📜',
                },
                {
                    label: 'الدعم الفني',
                    description: 'تواصل مع فريق الدعم الفني لمساعدتك',
                    value: 'tech_support',
                    emoji: '🛠️',
                },
            ]);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await message.channel.send({ embeds: [embed], components: [row] });
        await message.delete().catch(() => {});
    }
});

client.on('interactionCreate', async (interaction) => {
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_select') {
        const categoryValue = interaction.values[0];

        const ticketDetails = {
            scripts: {
                channelName: `scripts-${interaction.user.username}`,
                title: 'تذكرة قسم السكربتات 📜',
                description: `مرحباً بك ${interaction.user} في **قسم السكربتات**! 📜\n\nيرجى توضيح نوع السكربت الذي تحتاجه أو مشكلتك المتعلقة بالسكربتات، وسيقوم المسؤولون بالرد عليك في أقرب وقت.`
            },
            tech_support: {
                channelName: `support-${interaction.user.username}`,
                title: 'تذكرة الدعم الفني 🛠️',
                description: `مرحباً بك ${interaction.user} في **قسم الدعم الفني**! 🛠️\n\nيرجى كتابة استفسارك أو المشكلة التي تواجهك بالتفصيل، وسيقوم فريق الدعم <@&${CONFIG.STAFF_ROLE_ID}> بمساعدتك قريباً.`
            }
        };

        const selectedOption = ticketDetails[categoryValue];

        const existingChannel = interaction.guild.channels.cache.find(c => c.name === selectedOption.channelName.toLowerCase());
        if (existingChannel) {
            return interaction.reply({ content: `لديك تذكرة مفتوحة بالفعل: ${existingChannel}`, ephemeral: true });
        }

        const ticketChannel = await interaction.guild.channels.create({
            name: selectedOption.channelName,
            type: ChannelType.GuildText,
            parent: CONFIG.CATEGORY_ID,
            permissionOverwrites: [
                {
                    id: interaction.guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel],
                },
                {
                    id: interaction.user.id,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.AttachFiles],
                },
                {
                    id: CONFIG.STAFF_ROLE_ID,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.AttachFiles],
                },
            ],
        });

        const ticketEmbed = new EmbedBuilder()
            .setTitle(selectedOption.title)
            .setDescription(selectedOption.description)
            .setColor("#990000")
            .setTimestamp();

        const closeButton = new ButtonBuilder()
            .setCustomId('close_ticket')
            .setLabel('إغلاق التذكرة')
            .setStyle(ButtonStyle.Danger)
            .setEmoji('🔒');

        const row = new ActionRowBuilder().addComponents(closeButton);

        await ticketChannel.send({ content: `${interaction.user} | <@&${CONFIG.STAFF_ROLE_ID}>`, embeds: [ticketEmbed], components: [row] });
        await interaction.reply({ content: `تم فتح تذكرتك بنجاح: ${ticketChannel}`, ephemeral: true });
    }

    if (interaction.isButton() && interaction.customId === 'close_ticket') {
        if (!interaction.member.roles.cache.has(CONFIG.STAFF_ROLE_ID) && !interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return interaction.reply({ content: 'عذراً، هذا الخيار مخصص للإدارة والدعم الفني فقط.', ephemeral: true });
        }

        await interaction.reply('سيتم إغلاق التذكرة خلال 3 ثوانٍ...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
    }
});

client.login(MTUzODgxNjcyNDk4NjYzNDI5Mw.GiVWZ5.OdnflZP0xbvPqpgpI55QNLtniXNAkYwbtkPGEg);