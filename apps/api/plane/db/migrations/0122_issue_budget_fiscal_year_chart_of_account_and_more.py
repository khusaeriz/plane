# Generated migration - add budgeting fields to Issue and IssueVersion

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("db", "0121_alter_estimate_type"),
    ]

    operations = [
        migrations.AddField(
            model_name="issue",
            name="budget",
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="issue",
            name="fiscal_year",
            field=models.CharField(blank=True, max_length=10, null=True),
        ),
        migrations.AddField(
            model_name="issue",
            name="chart_of_account",
            field=models.CharField(blank=True, max_length=255, null=True),
        ),
        migrations.AddField(
            model_name="issueversion",
            name="budget",
            field=models.FloatField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="issueversion",
            name="fiscal_year",
            field=models.CharField(blank=True, max_length=10, null=True),
        ),
        migrations.AddField(
            model_name="issueversion",
            name="chart_of_account",
            field=models.CharField(blank=True, max_length=255, null=True),
        ),
    ]
