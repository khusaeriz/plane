# Generated migration - add category to chart of accounts

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("db", "0124_chart_of_account"),
    ]

    operations = [
        migrations.AddField(
            model_name="chartofaccount",
            name="category",
            field=models.CharField(blank=True, choices=[("OPEX", "OPEX"), ("CAPEX", "CAPEX")], max_length=10, null=True),
        ),
    ]
